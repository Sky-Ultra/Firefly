---
translationOf: uu-remote-enhancement-module.md
sourceHash: sha256:015d073601e59fc5d166431c7f04beee83089bca5590c937b6f9a41c1e379a86
---

That damn UU Remote app has started charging for features, so I decided to try an injection-based crack.

## The two repositories on the catalog page

I compared the `3-1.0.2` release tag in both repositories. It points to `bd33db8` in the author’s repository and `5d24046` in the distribution repository under `Xposed-Modules-Repo`. I used the author’s commit for this walkthrough. The two release records list the same SHA-256 digest for the module APK. Each tag points to a commit in its own repository, and the workflow publishes the module from a single build to both. I compared the digest fields in the release records. [Source tag][source-tag] · [Distribution tag][catalog-tag]

The author’s release includes the module APK, an integrated APK, and a checksum file. The distribution repository gets the module APK. The workflow also copies the catalog description from the author’s documentation. That explains why searching for the module by name often takes you to a repository containing little more than a description and a release history. [Release assets in the author’s repository][publish-assets] · [Catalog synchronization][catalog-sync]

## An APK with no launcher activity

In `AndroidManifest.xml`, the `application` element declares just a few attributes, including a label and a description. Gradle builds the project as an Android application package. The framework looks for entry point information under `META-INF/xposed` in the APK. [LSPosed module format][lsposed]

```xml
<application
    android:label="@string/app_name"
    android:description="@string/app_desc"
    android:allowBackup="false"
    android:hasCode="true" />
```

[Source][manifest]

`java_init.list` names the Java entry class, `scope.list` lists the module’s scope, and `module.prop` specifies the framework API versions and exception handling mode. Here `minApiVersion=101` and `targetApiVersion=102` refer to the Xposed framework API. Gradle’s `minSdk 26` and `targetSdk 35` refer to Android platform versions. Keep those two sets of numbers separate when checking compatibility. [Java entry point resource][entry-file] · [Android SDK configuration][gradle-config]

```properties
minApiVersion=101
targetApiVersion=102
staticScope=true
exceptionMode=protective
```

[Source][module]

The project keeps the libxposed API JAR in `app/libs` and declares it as a `compileOnly` dependency. Gradle uses the JAR to resolve API types when compiling Java. The JAR appears only on the compile classpath. The framework that loads the module supplies the implementation at runtime. [Gradle dependency configurations][android-deps] · [libxposed dependency example][libxposed]

```groovy
dependencies {
    compileOnly files('libs/libxposed-api-102.jar')
}
```

[Source][dependencies]

## How the framework loads the module

The `compileOnly` declaration reflects how the work is divided. The libxposed API defines the interface between the module and the framework. The framework loads the APK and creates the entry class instance. It selects modules by their enabled state and scope, reads the entry class names from `META-INF/xposed/java_init.list` in the APK, and loads each class in the relevant process. Each line contains one fully qualified class name. This project has just one line. [libxposed API 102 documentation][api-102]

```text
io.github.miam1ku.uuunlocker.ModuleMain
```

[Source][entry-res]

`ModuleMain` extends `XposedModule`. The framework first attaches its interface to the instance, a step the documentation calls `attachFramework()`, then calls `onModuleLoaded()`. The framework version and current process name are already available in that callback. The project immediately attaches `Xlog` and writes both values and the API version to one log entry. [Framework loading callback][api-lifecycle]

```java
@Override
public void onModuleLoaded(ModuleLoadedParam param) {
    Xlog.attach(this);
    Xlog.i("模块已加载: process=" + param.getProcessName()
            + " api=" + getApiVersion()
            + " framework=" + getFrameworkName() + " " + getFrameworkVersion());
}
```

[Source][module-loaded]

Loading the module and having the host package ready are separate events. The API has an earlier callback, `onPackageLoaded()`, when the default class loader is available. This project waits for `onPackageReady()`. By then, `AppComponentFactory` has prepared the class loader the package will actually use. An app with a custom factory may use a different loader from the default. The project checks the package name and logs the value of `isFirstPackage()`. Once the check passes, it hands the callback’s class loader and `ApplicationInfo` to `Engine`. [When the package is ready][api-lifecycle] · [The callback’s class loader][api-ready] · [Package name check][java-entry]

```java
Engine.start(this, param.getClassLoader(), param.getApplicationInfo());
```

[Source][package-handoff]

## Initialization starts only once

`Engine.start()` checks the class loader and then uses an atomic operation on the process’s `STARTED` flag. The first call sets it to `true`. Later calls return immediately. The code sets up the startup notice before handing initialization to a background thread. The flag records that initialization has started. If the thread fails, the code logs the error and makes no automatic retry in that process. [Background thread][engine-start]

```java
if (cl == null) {
    Xlog.i("classloader 为空，跳过");
    return;
}
if (!STARTED.compareAndSet(false, true)) {
    return;
}
```

[Source][start-thread]

Android may still be creating the `Application` when the class loader becomes available. Reading the cache requires an application context, so the initializer tries to get it immediately. If that fails, the code allows up to 1,500 milliseconds for it to appear. After the brief wait, it reads the host version code from the `ApplicationInfo` supplied by the callback. It calls `Cache.load()` only if it has a context. [Waiting for the application context][application-wait] · [Reading the host version][host-version]

```java
Context ctx = currentApplication();
if (ctx == null) {
    // 等 Application 出现：有了 Context 才能读同版本缓存，避免每次启动都全量扫描
    ctx = waitApplication(1500L);
}
int versionCode = versionCode(ai);

Roles roles = ctx == null ? null : Cache.load(ctx, versionCode);
```

[Source][engine-context]

## Caching by version

`Cache.load()` reads from the app’s private `SharedPreferences`. It compares the host’s `versionCode`, which is independent of the module version in the release tag. The first check compares a separately stored integer. The second, in `Roles.parse()`, checks the version inside the serialized data. A missing entry, a version mismatch, or an exception while reading all yield `null`, so the caller can handle them the same way. [Version check inside the cached data][roles-version]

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

[Source][version-cache]

A matching version makes the old result a candidate for reuse. Initialization still has to reconstruct the runtime objects using the current process’s class loader. Only a successful reconstruction counts as a cache hit. If the cache is missing or reconstruction fails, the code resolves the objects again. Updating the host invalidates the old version key. Updating just the module usually leaves the host version unchanged, so the cache remains readable. Reconstruction determines whether the data can still be used. [Cache hits and fallback][engine-cache-flow]

If the context is available at the end, the code passes the version and serialized results to a `SharedPreferences.Editor` together. If the application was still unavailable after the initial wait, initialization proceeds with resolution. When there are results to save, a separate thread waits up to about 20 seconds for the context. If it arrives, the thread writes the results for the next process launch. The save method returns immediately if the version code is invalid. [Deferred write][late-cache]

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

[Source][cache-save]

`apply()` updates the in-memory state first, then writes to disk asynchronously. When the save method returns, the write has been submitted. The catalog lists UU Remote 4.50.0 as the version tested. [Android documentation on `apply()`][preferences-apply] · [Catalog compatibility record][catalog]

## Why the startup notice waits

`StartupNotice` manages the module’s own information dialog. When an Activity resumes, it schedules the display work on the main thread, checks whether the Activity is finishing or has been destroyed, and waits 350 milliseconds. Another resume notification cancels the previously scheduled task. When a splash screen gives way to the main screen, usually only the second task runs. [Delay and dialog state][notice-state] · [Display logic][notice-lifecycle]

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

[Source][notice-task]

The code holds weak references to the dialog and its Activity. If the original Activity is destroyed before the user acknowledges the notice, a new Activity can display it again. Once the user confirms, the static variable `sAcknowledged` records that choice for the life of the process. The next process starts fresh. [Displaying and acknowledging the notice][notice-lifecycle]

A small wrapper called `Xlog` handles logging. The entry class passes it the framework object, and subsequent messages use a common tag. The wrapper catches exceptions so a failed log write won’t interrupt the work being logged.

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

[Source][log]

## The loader in the integrated APK

The integrated build includes the same module APK, packaged alongside a loader inside the app. The release workflow uses JingMatrix’s LSPatch `v1.2`. The loader corresponds to upstream commit `0dc50f4`, and its framework core is pinned to submodule commit `e00c5c5`. The following excerpts come from those two revisions. [Project version setting][project-lsp-version] · [LSPatch tag][lsp-version] · [Core submodule in the source tree][lsp-core-version]

Android uses `AppComponentFactory` when it creates application components. In the integrated package, LSPatch provides a bootstrap factory that hands startup over to the bundled loader. In `LSPApplication.onLoad()`, the loader chooses where to get modules. Manager mode uses `RemoteApplicationService`. The integrated release uses local mode, where `LocalApplicationService` supplies the embedded module. [Android’s component factory][android-app-factory] · [LSPatch bootstrap factory][lsp-factory] · [Catalog notes on the integrated build][catalog]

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

[Upstream source][lsp-service]

The local service locates the module APK in the application’s assets, copies it to the app’s cache directory, and prepares a module record for the framework. The cache filename includes the CRC of the embedded entry. On the next launch, the service can reuse that file and skip the copy. The earlier `Cache.java` stores the results of runtime resolution. This cache holds the module file itself. [Bundling the module with the app][lsp-embed] · [Reading the local module][lsp-local-service]

Once the module file is available, the upstream `ModuleLoader` reads the module’s own `module.prop`. The declared `targetApiVersion` is 102, so the loader takes the modern module branch and reads the same `java_init.list`. The Java entry point in the integrated package is still `ModuleMain`.

```java
if (targetApi >= 101) {
    legacy = false;
    readName(apkFile, "META-INF/xposed/java_init.list", moduleClassNames);
    readName(apkFile, "META-INF/xposed/native_init.list", moduleLibraryNames);
```

[Upstream source][lsp-entry-list]

`LSPApplication` starts the framework core with the local service. The core creates a module instance using the entry class name, attaches the framework interface, and calls `onModuleLoaded()` as described earlier. It dispatches `onPackageReady()` once the host’s actual class loader is ready. From there, the initialization thread and version cache follow the same Java code. [Starting the core][lsp-runtime] · [Package lifecycle dispatch][lsp-runtime-load] · [Creating the module instance][lsp-create-entry]

```kotlin
entries.forEach { entry ->
    runCatching { entry.onModuleLoaded(param) }
        .onFailure { e ->
            Log.e(TAG, "Error in onModuleLoaded for ${entry.javaClass.name}", e)
        }
}
```

[Upstream source][lsp-module-loaded]

| Stage | LSPosed module | Integrated LSPatch build |
| --- | --- | --- |
| Framework startup | LSPosed on the device loads the module within its configured scope | The app starts its bundled loader at launch |
| Module location | The framework selects a separately installed module APK based on whether it is enabled | The loader retrieves the embedded module APK from the app’s assets |
| Module updates | Update the separately installed module APK | Update to a new integrated package |

Both paths meet at the module entry point. In the startup log, the framework name and API version printed by `ModuleMain` connect the loading environment to the initialization that follows. [Module entry log][module-loaded]

## Release versions and signatures

The build workflow reads the version from the Android build’s `output-metadata.json` and forms a tag such as `3-1.0.2`. The first part, `3`, is the `versionCode`. The second, `1.0.2`, is the `versionName`. The release job can override Gradle’s defaults of `1` and `1.0.0`. The tag uses the values read after packaging, so the build output tells you which module version actually shipped. The integrated APK’s filename also includes the host version. [Gradle version defaults][gradle-config] · [How the release job handles versions][publish-version] · [Asset naming][publish-assets]

```python
meta = json.load(open("app/build/outputs/apk/release/output-metadata.json"))
el = meta["elements"][0]
print(f"code={el['versionCode']}")
print(f"name={el['versionName']}")
print(f"tag={el['versionCode']}-{el['versionName']}")
```

[Source][release-version]

The catalog also notes that the integrated build keeps the official app’s package name but uses a different signing key. To decide whether an APK can update an existing installation, Android checks the package name and signing identity for compatibility. Even if two filenames show the same version number, the system checks the identity inside the package. The digest comparison at the beginning covers only the module APK published in both repositories. [Catalog notes on the two builds][catalog] · [Android app signing][signing]

## The interface and server-side permissions

This project changes what the UU Remote client displays and how it makes local decisions. The catalog also describes features that depend on the server. A membership badge or an enabled button reflects the state the client has received or inferred. Whether a remote connection actually succeeds also depends on the permissions the server has granted that account. [Project feature overview][catalog]

Developers can use client state to decide how to draw the interface. For each request, the server needs to verify who is making it and whether they have permission to use the resource. A grayed-out button is a visual cue. When allocating a connection slot, the service still needs to check its records. That keeps authorization decisions tied to the same server-side data even when the display lags behind the account state. [OWASP mobile authentication and authorization][owasp]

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
