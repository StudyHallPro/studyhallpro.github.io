"use strict";

// Absolute base for all game assets on GitHub (raw.githack dev CDN).
// Change the branch ("main") or path if you ever move the build.
var RAW = "https://raw.githack.com/StudyHallPro/studyhallpro.github.io/main/games/aquapark/scripts/";

var scripts = document.getElementsByTagName("script"),
    scriptUrl = scripts[scripts.length - 1].src,
    // Derive root from the script's own URL if possible, but fall back to RAW
    // so we never end up with an empty string that resolves against file://
    root = scriptUrl.indexOf("master-loader.js") !== -1
        ? scriptUrl.split("master-loader.js")[0]
        : RAW,
    loaders = {
        unity: "unity.js",
        "unity-beta": "unity-beta.js",
        "unity-2020": "unity-2020.js"
    };

// Force local loader paths only when explicitly requested via the URL flag
if (0 <= window.location.href.indexOf("pokiForceLocalLoader")) {
    loaders.unity = "unity/dist/unity.js";
    loaders["unity-beta"] = "unity-beta/dist/unity-beta.js";
    loaders["unity-2020"] = "unity-2020/dist/unity-2020.js";
    root = RAW + "loaders/";
}

if (!window.config) throw Error("window.config not found");

var loader = loaders[window.config.loader];
if (!loader) throw Error('Loader "' + window.config.loader + '" not found');

// Always point the Unity WebGL loader at an absolute URL, never a relative
// "scripts/..." path (which would resolve against file:// and 404).
if (!window.config.unityWebglLoaderUrl) {
    var versionSplit = window.config.unityVersion ? window.config.unityVersion.split(".") : [],
        year = versionSplit[0],
        minor = versionSplit[1];

    switch (year) {
        case "2019":
            window.config.unityWebglLoaderUrl =
                RAW + (1 === minor
                    ? "loaders/v3/UnityLoader.2019.1.js"
                    : "loaders/v3/UnityLoader.2019.2.js");
            break;
        default:
            window.config.unityWebglLoaderUrl = RAW + "loaders/v3/UnityLoader.js";
    }
}

// Load sdk.js from the absolute base, then inject the Unity loader.
var sdkScript = document.createElement("script");
sdkScript.src = RAW + "sdk.js?v=22";
sdkScript.onload = function () {
    var i = document.createElement("script");
    i.src = root + loader;
    document.body.appendChild(i);
};
sdkScript.onerror = function () {
    // If sdk.js fails to load (offline / file:// CORS), still try the loader
    // so the game has a chance to boot instead of hanging forever.
    var i = document.createElement("script");
    i.src = root + loader;
    document.body.appendChild(i);
};
document.body.appendChild(sdkScript);
