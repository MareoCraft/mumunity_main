import { APP_CONFIG, OTP_SCRIPT_URLS } from "../config/appConfig";
import { normalizePhone } from "../utils/phone";

let otpLoaderPromise;

function findStringValueDeep(input, allowedKeys, seen = new Set()) {
  if (!input || typeof input !== "object") return "";
  if (seen.has(input)) return "";
  seen.add(input);

  const keys = Object.keys(input);
  for (const key of keys) {
    const value = input[key];
    if (allowedKeys.includes(String(key).toLowerCase()) && typeof value === "string" && value.trim()) {
      return value.trim();
    }
  }

  for (const key of keys) {
    const value = input[key];
    if (value && typeof value === "object") {
      const nested = findStringValueDeep(value, allowedKeys, seen);
      if (nested) return nested;
    }
  }
  return "";
}

export function extractToken(payload) {
  return findStringValueDeep(payload, [
    "token",
    "accesstoken",
    "access_token",
    "jwt",
    "jwttoken",
    "auth_token",
    "verificationtoken",
    "access-token"
  ]);
}

export function extractPhone(payload) {
  return findStringValueDeep(payload, ["mobile", "phone", "identifier", "number", "mobile_number", "phone_number"]);
}

export function ensureOtpWidgetLoaded() {
  if (typeof window.initSendOTP === "function") return Promise.resolve();
  if (otpLoaderPromise) return otpLoaderPromise;

  otpLoaderPromise = new Promise((resolve, reject) => {
    let index = 0;

    const tryNext = () => {
      if (index >= OTP_SCRIPT_URLS.length) {
        reject(new Error("Unable to load MSG91 OTP widget."));
        return;
      }

      const script = document.createElement("script");
      script.src = OTP_SCRIPT_URLS[index];
      script.async = true;
      script.onload = () => {
        if (typeof window.initSendOTP === "function") {
          resolve();
        } else {
          index += 1;
          tryNext();
        }
      };
      script.onerror = () => {
        index += 1;
        tryNext();
      };
      document.head.appendChild(script);
    };

    tryNext();
  });

  return otpLoaderPromise;
}

export async function verifyTokenWithMsg91(accessToken) {
  const response = await fetch(APP_CONFIG.msg91.verifyApiUrl, {
    method: "POST",
    headers: { "Content-Type": "application/json", Accept: "application/json" },
    body: JSON.stringify({
      authkey: APP_CONFIG.msg91.authKey,
      "access-token": accessToken
    })
  });

  const raw = await response.text();
  const json = raw ? JSON.parse(raw) : {};
  if (!response.ok || json.type === "error") {
    throw new Error(json.message || "MSG91 verification failed.");
  }
  return json;
}

export function openOtpWidget(phone, onSuccess, onFailure) {
  if (typeof window.initSendOTP !== "function") {
    throw new Error("OTP widget is not loaded.");
  }

  const identifier = normalizePhone(phone);
  window.initSendOTP({
    widgetId: APP_CONFIG.msg91.widgetId,
    tokenAuth: APP_CONFIG.msg91.tokenAuth,
    identifier,
    success: onSuccess,
    failure: onFailure
  });
}
