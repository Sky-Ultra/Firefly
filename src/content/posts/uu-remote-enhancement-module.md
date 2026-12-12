---
title: UU 远程增强的模块
titleEn: The UU Remote Enhancement Module
published: 2026-12-12
description: |-
  键鼠收费？打洞收费？
  不存在的。
descriptionEn: |-
  Pay for keyboard and mouse control? Pay for NAT hole punching?
  No way.
image: random
tags: [UU 远程, Android, Xposed]
tagsEn: [UU Remote, Android, Xposed]
category: 指南
categoryEn: Guides
author: Sky
comment: true
draft: false
---

最近傻逼UU远程开始收费了，所以决定给UU远程做一个注入式爆破

## 目录页上的两个仓库

我对照了 `3-1.0.2` 这个发布标签。它在作者仓库指向 `bd33db8`，在 `Xposed-Modules-Repo` 的分发仓库指向 `5d24046`。这次阅读以作者仓库的提交为准。两个发布记录里，模块 APK 标注的 SHA-256 也相同。标签各自指向仓库里的提交，工作流把同一次构建的模块包发到两边。这里核对的是发布记录里的摘要字段。[源码标签][source-tag] · [分发仓库标签][catalog-tag]

作者仓库的 Release 有模块 APK、集成版 APK 和校验清单。分发仓库拿到其中的模块 APK，目录上的介绍也由工作流从作者仓库的文档同步过去。所以顺着模块名搜到分发仓库时，看到的往往只有一份说明和发布历史。[作者仓库的附件清单][publish-assets] · [目录同步流程][catalog-sync]

## 一个没有启动页的 APK

`AndroidManifest.xml` 只给 `application` 声明了标签、描述等属性。这个工程会被 Gradle 打成 Android 应用包，框架要找的入口信息放在 APK 里的 `META-INF/xposed`。[LSPosed 的模块格式][lsposed]

```xml
<application
    android:label="@string/app_name"
    android:description="@string/app_desc"
    android:allowBackup="false"
    android:hasCode="true" />
```

[源码][manifest]

`java_init.list` 写的是 Java 入口类，`scope.list` 列出模块作用域，`module.prop` 声明框架 API 版本和异常处理模式。这里的 `minApiVersion=101` 和 `targetApiVersion=102` 说的是 Xposed 框架接口。Gradle 写的 `minSdk 26` 和 `targetSdk 35` 则是 Android 平台版本。看兼容性时，这两组数字得分开读。[Java 入口资源][entry-file] · [Android SDK 配置][gradle-config]

```properties
minApiVersion=101
targetApiVersion=102
staticScope=true
exceptionMode=protective
```

[源码][module]

项目把 libxposed API JAR 放在 `app/libs`，用 `compileOnly` 引入。编译 Java 时，Gradle 用这份 JAR 识别 API 类型。它只进入编译类路径，运行时的实现由加载模块的框架提供。[Gradle 的依赖类型][android-deps] · [libxposed 的依赖示例][libxposed]

```groovy
dependencies {
    compileOnly files('libs/libxposed-api-102.jar')
}
```

[源码][dependencies]

## 框架加载模块

`compileOnly` 说明了两边的分工。libxposed API 是模块和框架之间的接口，负责加载 APK 和创建入口实例的是框架。框架按启用状态和作用域选出要加载的模块，从 APK 的 `META-INF/xposed/java_init.list` 读取入口类名，再在相应进程里加载它。这个文件每行是一个完整类名，项目中只有一行。[libxposed API 102 文档][api-102]

```text
io.github.miam1ku.uuunlocker.ModuleMain
```

[源码][entry-res]

`ModuleMain` 继承 `XposedModule`。框架先把自己的接口接到入口实例上，这一步在文档里叫 `attachFramework()`，随后调用 `onModuleLoaded()`。所以这个回调里已经能取到框架版本和当前进程名。项目一进回调就接上 `Xlog`，并把这两个信息和 API 版本写进同一条日志。[框架的加载回调][api-lifecycle]

```java
@Override
public void onModuleLoaded(ModuleLoadedParam param) {
    Xlog.attach(this);
    Xlog.i("模块已加载: process=" + param.getProcessName()
            + " api=" + getApiVersion()
            + " framework=" + getFrameworkName() + " " + getFrameworkVersion());
}
```

[源码][module-loaded]

模块加载和宿主包就绪是两件事。API 里还有一个更早的 `onPackageLoaded()`，那时默认类加载器已经可用。项目等的是 `onPackageReady()`，此时 `AppComponentFactory` 已经准备好该包实际使用的类加载器。碰到应用自定义了工厂，后者可能和默认加载器不同。项目先检查包名，`isFirstPackage()` 只记在日志里。通过检查后，把回调给出的类加载器和 `ApplicationInfo` 一起交给 `Engine`。[包就绪时机][api-lifecycle] · [回调里的类加载器][api-ready] · [包名检查][java-entry]

```java
Engine.start(this, param.getClassLoader(), param.getApplicationInfo());
```

[源码][package-handoff]

## 初始化只启动一次

`Engine.start()` 先检查类加载器，再用进程里的 `STARTED` 做一次原子交换。第一次调用把标志置为 `true`，后面的调用直接返回。接下来源码先接好启动提示，再把初始化交给一个后台线程。这个标志记的是「已经开始」。线程出错会记日志，同一进程也不会自动再试。[后台线程][engine-start]

```java
if (cl == null) {
    Xlog.i("classloader 为空，跳过");
    return;
}
if (!STARTED.compareAndSet(false, true)) {
    return;
}
```

[源码][start-thread]

类加载器可用时，Android 的 `Application` 还可能没创建。读缓存需要应用上下文，所以初始化先试着拿一次。拿不到就短等，源码给了 1500 毫秒的等待窗口。短等结束后，用回调传进来的 `ApplicationInfo` 取宿主版本号。上下文已经可用，才会调用 `Cache.load()`。[等待应用上下文][application-wait] · [宿主版本号的读取][host-version]

```java
Context ctx = currentApplication();
if (ctx == null) {
    // 等 Application 出现：有了 Context 才能读同版本缓存，避免每次启动都全量扫描
    ctx = waitApplication(1500L);
}
int versionCode = versionCode(ai);

Roles roles = ctx == null ? null : Cache.load(ctx, versionCode);
```

[源码][engine-context]

## 版本缓存

`Cache.load()` 从应用私有的 `SharedPreferences` 读取。这里比的是宿主的 `versionCode`，跟发布标签里的模块版本是两条线。第一关比较单独保存的整数版本，第二关在 `Roles.parse()` 里检查序列化内容自己的版本。读不到、版本对不上、读取时抛出异常，都会返回 `null`。上层就可以用同一条路径处理这些情况。[缓存内容的版本检查][roles-version]

```java
static Roles load(Context ctx, int versionCode) {
    if (ctx == null || versionCode <= 0) {
        return null;
    }
    try {
        SharedPreferences sp = ctx.getSharedPreferences(SP, Context.MODE_PRIVATE);
        if (sp.getInt(K_VERSION, -1) != versionCode) {
            return null;
        }
        return Roles.parse(versionCode, sp.getString(K_ROLES, null));
    } catch (Throwable t) {
        Xlog.e("cache load failed", t);
        return null;
    }
}
```

[源码][version-cache]

版本相同，说明可以试着复用旧结果。初始化还会用当前进程的类加载器重建这次运行需要的对象。重建能走通，才算真正用上缓存。缓存没读到或重建失败，都回到本次的解析。宿主更新会让旧的版本键失效。只更新模块时，宿主版本号通常照旧，缓存还能被读到，最后仍由这次重建决定是否采用。[缓存命中与解析回退][engine-cache-flow]

收尾时，上下文已经到了，就直接把版本号和序列化结果一起交给 `SharedPreferences.Editor`。如果第一次等待用完时应用还没起来，初始化先走解析路径。有结果需要存下来时，另起一个线程等上下文，最多约 20 秒。等到了再补写，留给下一次进程启动。版本号无效时，保存方法会直接退出。[延后写入][late-cache]

```java
static void save(Context ctx, int versionCode, Roles roles) {
    if (ctx == null || roles == null || versionCode <= 0) {
        return;
    }
    try {
        ctx.getSharedPreferences(SP, Context.MODE_PRIVATE).edit()
                .putInt(K_VERSION, versionCode)
                .putString(K_ROLES, roles.serialize(versionCode))
                .apply();
    } catch (Throwable t) {
        Xlog.e("cache save failed", t);
    }
}
```

[源码][cache-save]

`apply()` 先把修改反映到内存，再异步写到磁盘。保存方法执行完，只表示已提交这次写入。目录里记录的验证版本是 UU 远程 4.50.0。[Android 对 `apply()` 的说明][preferences-apply] · [目录上的兼容性记录][catalog]

## 启动提示要等一会儿

`StartupNotice` 管的是模块自己的说明弹窗。收到 Activity 恢复到前台的通知后，它把显示工作排到主线程，检查页面是否正在退出或已经销毁，再等 350 毫秒。期间又收到新的恢复通知时，会撤掉前一个待执行的任务。启动页接着打开主页面时，通常只剩后一个任务会执行。[延时和弹窗状态][notice-state] · [显示流程][notice-lifecycle]

```java
if (sPendingTask != null) {
    MAIN.removeCallbacks(sPendingTask);
}
sPendingTask = () -> {
    sPendingTask = null;
    showDialog(act);
};
MAIN.postDelayed(sPendingTask, SHOW_DELAY_MS);
```

[源码][notice-task]

弹窗和它所属的 Activity 用弱引用记录。原先承载弹窗的页面已经销毁、用户还没确认时，新页面仍可接着显示。用户点确认后，`sAcknowledged` 记在进程内的静态变量里，下一次进程启动会重新开始。[显示与确认][notice-lifecycle]

日志另有一个短封装 `Xlog`。入口拿到框架对象后把它交给这个类，后续消息用同一个标签发出去。封装捕获了写日志时抛出的异常，避免一次日志失败干扰原本的工作。

```java
static void i(String msg) {
    try {
        XposedModule mod = sMod;
        if (mod != null) {
            mod.log(Log.INFO, TAG, msg);
        }
    } catch (Throwable ignored) {
    }
}
```

[源码][log]

## 集成版里的加载器

集成版仍然带着前面那个模块 APK，只是把它和加载器一起装进了应用包。发布工作流用的是 JingMatrix 的 LSPatch `v1.2`。加载器对应上游提交 `0dc50f4`，它使用的框架核心固定在子模块提交 `e00c5c5`。下面的摘录来自这两份源码。[项目的版本配置][project-lsp-version] · [LSPatch 的标签][lsp-version] · [源码树中的核心子模块][lsp-core-version]

Android 创建应用组件时会经过 `AppComponentFactory`。集成包里，LSPatch 放了一个引导用的工厂类，把启动过程接到包内的加载器。轮到 `LSPApplication.onLoad()` 时，加载器先选模块从哪里来。管理器模式用 `RemoteApplicationService`，项目发布的集成版用本地模式，由 `LocalApplicationService` 交出内嵌模块。[Android 的组件工厂][android-app-factory] · [LSPatch 的引导工厂][lsp-factory] · [目录的集成版说明][catalog]

```java
IFrameworkService service;
if (config.optBoolean("useManager")) {
    var managerPackage = config.optString("managerPackageName", Constants.MANAGER_PACKAGE_NAME);
    if (managerPackage.isEmpty()) managerPackage = Constants.MANAGER_PACKAGE_NAME;
    Log.i(TAG, "Manager package: " + managerPackage);
    service = new RemoteApplicationService(context, managerPackage);
} else {
    service = new LocalApplicationService(context);
}
```

[上游源码][lsp-service]

本地服务从应用资源里找到模块 APK，把它复制到应用自己的缓存目录，再给框架整理成模块记录。缓存文件名带有嵌入条目的 CRC。下次启动若找到这个文件，就直接复用，省去再从应用包里复制一次。上面 `Cache.java` 存的是模块运行后的解析结果，这里存的是模块文件本身。[模块随应用打包][lsp-embed] · [本地模块读取][lsp-local-service]

拿到模块文件后，上游的 `ModuleLoader` 会读取它自己的 `module.prop`。这份模块声明的 `targetApiVersion` 是 102，会走现代模块分支，继续读取同一份 `java_init.list`。所以集成版里找到的 Java 入口仍然是 `ModuleMain`。

```java
if (targetApi >= 101) {
    legacy = false;
    readName(apkFile, "META-INF/xposed/java_init.list", moduleClassNames);
    readName(apkFile, "META-INF/xposed/native_init.list", moduleLibraryNames);
```

[上游源码][lsp-entry-list]

`LSPApplication` 用本地服务启动框架核心，核心按入口类名创建模块实例，将框架接口附上，再调用前文提到的 `onModuleLoaded()`。到宿主实际的类加载器准备好时，才派发 `onPackageReady()`。从那里开始，项目里的初始化线程和版本缓存照着原来的 Java 代码走。[加载器启动核心][lsp-runtime] · [包生命周期的派发时机][lsp-runtime-load] · [创建模块实例][lsp-create-entry]

```kotlin
entries.forEach { entry ->
    runCatching { entry.onModuleLoaded(param) }
        .onFailure { e ->
            Log.e(TAG, "Error in onModuleLoaded for ${entry.javaClass.name}", e)
        }
}
```

[上游源码][lsp-module-loaded]

| 环节 | LSPosed 模块版 | LSPatch 集成版 |
| --- | --- | --- |
| 框架从哪里起来 | 设备上的 LSPosed 在配置的作用域内加载模块 | 应用启动时带起集成包内的加载器 |
| 去哪里找模块 | 框架根据启用状态选取独立安装的模块 APK | 加载器从应用资源里取出内嵌的模块 APK |
| 更新模块时 | 更新那份单独的模块 APK | 随新的集成包一起更新 |

这两条路在模块入口处汇合。看启动日志时，`ModuleMain` 打出的框架名和 API 版本，正好能把前面采用的加载环境和后面的初始化连起来。[模块的入口日志][module-loaded]

## 发布包的版本和签名

构建工作流从 Android 产物的 `output-metadata.json` 读取版本，再拼出 `3-1.0.2` 这样的标签。前面的 `3` 是 `versionCode`，后面的 `1.0.2` 是 `versionName`。Gradle 文件里的 `1` 和 `1.0.0` 是默认值，发布任务可以覆盖它们。标签取的是打包后读出的值，所以得看构建产物才能知道这一轮实际发了哪个模块版本。集成版的附件名里还多了一份宿主版本。[Gradle 版本默认值][gradle-config] · [发布任务的版本处理][publish-version] · [附件命名][publish-assets]

```python
meta = json.load(open("app/build/outputs/apk/release/output-metadata.json"))
el = meta["elements"][0]
print(f"code={el['versionCode']}")
print(f"name={el['versionName']}")
print(f"tag={el['versionCode']}-{el['versionName']}")
```

[源码][release-version]

目录对集成版还有一条说明，它保留官方应用的包名，但用的是不同签名。Android 判断 APK 能否覆盖更新时，要核对包名和兼容的签名身份。文件名里写了相同的版本号，系统仍会按包内的身份信息判断。前面比对的摘要只涉及两处同时发布的模块包。[目录对两种产物的说明][catalog] · [Android 应用签名][signing]

## 界面和服务端权限

这个项目改动的是 UU 远程的本地展示与判定。目录介绍里也写到了依赖服务端的能力。界面上的会员标志、按钮能不能点，反映的是客户端当前拿到或推导出的状态。一条远程连接能否建立，还要看服务端给这个账号开放了什么。[项目的功能说明][catalog]

对开发者来说，客户端的状态适合拿来决定界面怎么画。服务端要根据每次请求的身份和所操作的资源核对授权。比如按钮画灰只是界面提示，实际发放连接名额时仍要查服务侧的记录。这样界面显示偶尔落后于账号状态时，授权结果仍取自同一份服务端数据。[OWASP 移动端身份验证与授权][owasp]

[catalog]: https://modules.lsposed.org/module/io.github.miam1ku.uuunlocker/
[source-tag]: https://api.github.com/repos/MiaM1ku/uu-enhance-android/git/ref/tags/3-1.0.2
[catalog-tag]: https://api.github.com/repos/Xposed-Modules-Repo/io.github.miam1ku.uuunlocker/git/ref/tags/3-1.0.2
[publish-assets]: https://github.com/MiaM1ku/uu-enhance-android/blob/bd33db8114ab1b69ad3f8883d90780107a555371/.github/workflows/publish.yml#L130-L158
[catalog-sync]: https://github.com/MiaM1ku/uu-enhance-android/blob/bd33db8114ab1b69ad3f8883d90780107a555371/.github/workflows/publish.yml#L195-L223
[lsposed]: https://github.com/LSPosed/LSPosed/wiki/Develop-Xposed-Modules-Using-Modern-Xposed-API
[manifest]: https://github.com/MiaM1ku/uu-enhance-android/blob/bd33db8114ab1b69ad3f8883d90780107a555371/app/src/main/AndroidManifest.xml#L4-L8
[entry-file]: https://github.com/MiaM1ku/uu-enhance-android/blob/bd33db8114ab1b69ad3f8883d90780107a555371/app/src/main/resources/META-INF/xposed/java_init.list
[gradle-config]: https://github.com/MiaM1ku/uu-enhance-android/blob/bd33db8114ab1b69ad3f8883d90780107a555371/app/build.gradle#L11-L25
[module]: https://github.com/MiaM1ku/uu-enhance-android/blob/bd33db8114ab1b69ad3f8883d90780107a555371/app/src/main/resources/META-INF/xposed/module.prop#L1-L4
[android-deps]: https://developer.android.com/build/dependencies
[libxposed]: https://github.com/libxposed/api#integration
[dependencies]: https://github.com/MiaM1ku/uu-enhance-android/blob/bd33db8114ab1b69ad3f8883d90780107a555371/app/build.gradle#L55-L57
[java-entry]: https://github.com/MiaM1ku/uu-enhance-android/blob/bd33db8114ab1b69ad3f8883d90780107a555371/app/src/main/java/io/github/miam1ku/uuunlocker/ModuleMain.java#L9-L32
[engine-start]: https://github.com/MiaM1ku/uu-enhance-android/blob/bd33db8114ab1b69ad3f8883d90780107a555371/app/src/main/java/io/github/miam1ku/uuunlocker/Engine.java#L20-L43
[version-cache]: https://github.com/MiaM1ku/uu-enhance-android/blob/bd33db8114ab1b69ad3f8883d90780107a555371/app/src/main/java/io/github/miam1ku/uuunlocker/Cache.java#L16-L30
[notice-state]: https://github.com/MiaM1ku/uu-enhance-android/blob/bd33db8114ab1b69ad3f8883d90780107a555371/app/src/main/java/io/github/miam1ku/uuunlocker/StartupNotice.java#L27-L35
[notice-lifecycle]: https://github.com/MiaM1ku/uu-enhance-android/blob/bd33db8114ab1b69ad3f8883d90780107a555371/app/src/main/java/io/github/miam1ku/uuunlocker/StartupNotice.java#L65-L126
[notice-task]: https://github.com/MiaM1ku/uu-enhance-android/blob/bd33db8114ab1b69ad3f8883d90780107a555371/app/src/main/java/io/github/miam1ku/uuunlocker/StartupNotice.java#L83-L90
[log]: https://github.com/MiaM1ku/uu-enhance-android/blob/bd33db8114ab1b69ad3f8883d90780107a555371/app/src/main/java/io/github/miam1ku/uuunlocker/Xlog.java#L21-L29
[release-version]: https://github.com/MiaM1ku/uu-enhance-android/blob/bd33db8114ab1b69ad3f8883d90780107a555371/.github/workflows/build.yml#L36-L40
[signing]: https://developer.android.com/studio/publish/app-signing
[owasp]: https://mas.owasp.org/MASVS/controls/MASVS-AUTH-1/
[publish-version]: https://github.com/MiaM1ku/uu-enhance-android/blob/bd33db8114ab1b69ad3f8883d90780107a555371/.github/workflows/publish.yml#L60-L80
[api-102]: https://libxposed.github.io/api/io/github/libxposed/api/package-summary.html
[api-lifecycle]: https://libxposed.github.io/api/io/github/libxposed/api/XposedModuleInterface.html
[api-ready]: https://libxposed.github.io/api/io/github/libxposed/api/XposedModuleInterface.PackageReadyParam.html
[preferences-apply]: https://developer.android.com/reference/android/content/SharedPreferences.Editor#apply()
[entry-res]: https://github.com/MiaM1ku/uu-enhance-android/blob/bd33db8114ab1b69ad3f8883d90780107a555371/app/src/main/resources/META-INF/xposed/java_init.list#L1
[module-loaded]: https://github.com/MiaM1ku/uu-enhance-android/blob/bd33db8114ab1b69ad3f8883d90780107a555371/app/src/main/java/io/github/miam1ku/uuunlocker/ModuleMain.java#L11-L17
[package-handoff]: https://github.com/MiaM1ku/uu-enhance-android/blob/bd33db8114ab1b69ad3f8883d90780107a555371/app/src/main/java/io/github/miam1ku/uuunlocker/ModuleMain.java#L28
[start-thread]: https://github.com/MiaM1ku/uu-enhance-android/blob/bd33db8114ab1b69ad3f8883d90780107a555371/app/src/main/java/io/github/miam1ku/uuunlocker/Engine.java#L26-L32
[engine-context]: https://github.com/MiaM1ku/uu-enhance-android/blob/bd33db8114ab1b69ad3f8883d90780107a555371/app/src/main/java/io/github/miam1ku/uuunlocker/Engine.java#L52-L59
[cache-save]: https://github.com/MiaM1ku/uu-enhance-android/blob/bd33db8114ab1b69ad3f8883d90780107a555371/app/src/main/java/io/github/miam1ku/uuunlocker/Cache.java#L32-L44
[application-wait]: https://github.com/MiaM1ku/uu-enhance-android/blob/bd33db8114ab1b69ad3f8883d90780107a555371/app/src/main/java/io/github/miam1ku/uuunlocker/Engine.java#L132-L147
[host-version]: https://github.com/MiaM1ku/uu-enhance-android/blob/bd33db8114ab1b69ad3f8883d90780107a555371/app/src/main/java/io/github/miam1ku/uuunlocker/Engine.java#L109-L130
[roles-version]: https://github.com/MiaM1ku/uu-enhance-android/blob/bd33db8114ab1b69ad3f8883d90780107a555371/app/src/main/java/io/github/miam1ku/uuunlocker/Roles.java#L54-L80
[engine-cache-flow]: https://github.com/MiaM1ku/uu-enhance-android/blob/bd33db8114ab1b69ad3f8883d90780107a555371/app/src/main/java/io/github/miam1ku/uuunlocker/Engine.java#L59-L81
[late-cache]: https://github.com/MiaM1ku/uu-enhance-android/blob/bd33db8114ab1b69ad3f8883d90780107a555371/app/src/main/java/io/github/miam1ku/uuunlocker/Engine.java#L87-L101
[project-lsp-version]: https://github.com/MiaM1ku/uu-enhance-android/blob/bd33db8114ab1b69ad3f8883d90780107a555371/.github/workflows/publish.yml#L31-L34
[lsp-version]: https://api.github.com/repos/JingMatrix/LSPatch/git/ref/tags/v1.2
[lsp-core-version]: https://github.com/JingMatrix/LSPatch/tree/0dc50f42503711b14f5e2bb217c2bdd6321ce5be
[android-app-factory]: https://developer.android.com/reference/android/app/AppComponentFactory
[lsp-factory]: https://github.com/JingMatrix/LSPatch/blob/0dc50f42503711b14f5e2bb217c2bdd6321ce5be/meta-loader/src/main/java/org/lsposed/lspatch/metaloader/LSPAppComponentFactoryStub.java#L30-L48
[lsp-service]: https://github.com/JingMatrix/LSPatch/blob/0dc50f42503711b14f5e2bb217c2bdd6321ce5be/patch-loader/src/main/java/org/lsposed/lspatch/loader/LSPApplication.java#L94-L102
[lsp-embed]: https://github.com/JingMatrix/LSPatch/blob/0dc50f42503711b14f5e2bb217c2bdd6321ce5be/patch/src/main/java/org/lsposed/patch/ApkPatcher.java#L387-L397
[lsp-local-service]: https://github.com/JingMatrix/LSPatch/blob/0dc50f42503711b14f5e2bb217c2bdd6321ce5be/patch-loader/src/main/java/org/lsposed/lspatch/service/LocalApplicationService.java#L34-L81
[lsp-entry-list]: https://github.com/JingMatrix/LSPatch/blob/0dc50f42503711b14f5e2bb217c2bdd6321ce5be/share/android/src/main/java/org/lsposed/lspatch/util/ModuleLoader.java#L104-L107
[lsp-runtime]: https://github.com/JingMatrix/LSPatch/blob/0dc50f42503711b14f5e2bb217c2bdd6321ce5be/patch-loader/src/main/java/org/lsposed/lspatch/loader/LSPApplication.java#L114-L140
[lsp-runtime-load]: https://github.com/JingMatrix/LSPatch/blob/0dc50f42503711b14f5e2bb217c2bdd6321ce5be/patch-loader/src/main/java/org/lsposed/lspatch/loader/LSPApplication.java#L198-L213
[lsp-create-entry]: https://github.com/JingMatrix/Vector/blob/e00c5c5038bbcc14e0b382ab893301d6993e6989/xposed/src/main/kotlin/org/matrix/vector/impl/core/VectorModuleManager.kt#L160-L179
[lsp-module-loaded]: https://github.com/JingMatrix/Vector/blob/e00c5c5038bbcc14e0b382ab893301d6993e6989/xposed/src/main/kotlin/org/matrix/vector/impl/core/VectorModuleManager.kt#L76-L81
