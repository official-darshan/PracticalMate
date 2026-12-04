"use client";

import { useState, useRef, FormEvent, ChangeEvent } from "react";
import { useRouter } from "next/navigation";
import {
  Camera,
  CheckCircle2,
  AlertCircle,
  Loader2,
  Trash2,
  User as UserIcon,
} from "lucide-react";
import { getCountries, getStates, getCities } from "@/lib/locations";
import { t, type Language } from "@/lib/i18n";

export interface ProfileUser {
  id: string;
  name: string;
  email: string;
  avatarUrl: string | null;
  gender: string | null;
  phone: string | null;
  accountType: string | null;
  country: string | null;
  state: string | null;
  city: string | null;
  address: string | null;
  companyName: string | null;
}

interface ProfileFormProps {
  initialUser: ProfileUser;
  language?: Language;
  submitLabel?: string;
  onSuccess?: (updatedUser: ProfileUser) => void;
}

const ACCOUNT_TYPES = [
  { value: "student", label: "Student" },
  { value: "professional", label: "Professional" },
  { value: "business_owner", label: "Business Owner" },
  { value: "individual", label: "Individual" },
] as const;

const GENDERS = [
  "Prefer not to say",
  "Male",
  "Female",
  "Non-binary",
  "Other",
] as const;

async function resizeImageToCompactDataUrl(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error("Could not read image file."));
    reader.onload = () => {
      const img = new Image();
      img.onerror = () => reject(new Error("Invalid image file."));
      img.onload = () => {
        const attempts = [
          { size: 160, quality: 0.82 },
          { size: 128, quality: 0.72 },
          { size: 96, quality: 0.6 },
        ];
        const canvas = document.createElement("canvas");
        const ctx = canvas.getContext("2d");
        if (!ctx) {
          reject(new Error("Canvas not supported."));
          return;
        }

        for (const { size, quality } of attempts) {
          canvas.width = size;
          canvas.height = size;
          ctx.clearRect(0, 0, size, size);
          const minDim = Math.min(img.width, img.height);
          const sx = (img.width - minDim) / 2;
          const sy = (img.height - minDim) / 2;
          ctx.drawImage(img, sx, sy, minDim, minDim, 0, 0, size, size);
          const dataUrl = canvas.toDataURL("image/jpeg", quality);
          if (dataUrl.length <= 180_000) {
            resolve(dataUrl);
            return;
          }
        }
        reject(new Error("Image is too large even after compression. Please pick a smaller photo."));
      };
      img.src = reader.result as string;
    };
    reader.readAsDataURL(file);
  });
}

export default function ProfileForm({
  initialUser,
  language = "en",
  submitLabel,
  onSuccess,
}: ProfileFormProps) {
  const router = useRouter();
  const fileInputRef = useRef<HTMLInputElement>(null);

  const countries = getCountries();
  const initialCountry = initialUser.country || "India";
  const initialStates = getStates(initialCountry);
  const initialState =
    initialUser.state && initialStates.includes(initialUser.state)
      ? initialUser.state
      : initialStates[0] || "";
  const initialCities = getCities(initialCountry, initialState);
  const initialCity =
    initialUser.city && initialCities.includes(initialUser.city)
      ? initialUser.city
      : initialCities[0] || "";

  const [name, setName] = useState(initialUser.name || "");
  const [avatarUrl, setAvatarUrl] = useState(initialUser.avatarUrl || "");
  const [avatarError, setAvatarError] = useState(false);
  const [gender, setGender] = useState(initialUser.gender || "");
  const [phone, setPhone] = useState(initialUser.phone || "");
  const [accountType, setAccountType] = useState(
    initialUser.accountType || "student"
  );
  const [country, setCountry] = useState(initialCountry);
  const [stateVal, setStateVal] = useState(initialState);
  const [city, setCity] = useState(initialCity);
  const [address, setAddress] = useState(initialUser.address || "");
  const [companyName, setCompanyName] = useState(initialUser.companyName || "");

  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [saved, setSaved] = useState(false);

  const availableStates = getStates(country);
  const availableCities = getCities(country, stateVal);
  const showCompanyField =
    accountType === "professional" || accountType === "business_owner";

  function handleCountryChange(nextCountry: string) {
    setCountry(nextCountry);
    const nextStates = getStates(nextCountry);
    const firstState = nextStates[0] || "";
    setStateVal(firstState);
    const nextCities = getCities(nextCountry, firstState);
    setCity(nextCities[0] || "");
  }

  function handleStateChange(nextState: string) {
    setStateVal(nextState);
    const nextCities = getCities(country, nextState);
    setCity(nextCities[0] || "");
  }

  async function handleFileChange(e: ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    setError(null);
    try {
      const dataUrl = await resizeImageToCompactDataUrl(file);
      setAvatarError(false);
      setAvatarUrl(dataUrl);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Could not process image. Please try another photo."
      );
    }
  }

  async function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError(null);
    setSaved(false);

    if (name.trim().length < 2) {
      setError("Name must be at least 2 characters long.");
      return;
    }

    setSaving(true);
    try {
      const res = await fetch("/api/profile", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: name.trim(),
          avatarUrl: avatarUrl || null,
          gender: gender || null,
          phone: phone.trim() || null,
          accountType,
          country: country || null,
          state: stateVal || null,
          city: city || null,
          address: address.trim() || null,
          companyName: showCompanyField ? companyName.trim() || null : null,
        }),
      });

      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        setError(data.error || "Failed to save profile.");
        return;
      }

      setSaved(true);
      router.refresh();
      if (onSuccess && data.user) {
        onSuccess(data.user);
      }
    } catch {
      setError("Network error while saving profile.");
    } finally {
      setSaving(false);
    }
  }

  const inputClass =
    "w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm text-slate-900 placeholder-slate-400 transition-colors focus:border-indigo-500 focus:bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500/20 dark:border-white/10 dark:bg-slate-900/70 dark:text-white dark:placeholder-slate-500 dark:focus:border-indigo-400 dark:focus:bg-slate-900";
  const selectClass =
    "w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm text-slate-900 transition-colors focus:border-indigo-500 focus:bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500/20 dark:border-white/10 dark:bg-slate-900 dark:text-slate-100 dark:focus:border-indigo-400";
  const optionClass = "bg-white text-slate-900 dark:bg-slate-900 dark:text-slate-100";
  const labelClass =
    "mb-1.5 block text-xs font-semibold uppercase tracking-wider text-slate-600 dark:text-slate-300";

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      {error && (
        <div
          role="alert"
          className="flex items-center gap-2.5 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700 dark:border-rose-500/30 dark:bg-rose-500/10 dark:text-rose-200"
        >
          <AlertCircle className="h-4 w-4 shrink-0 text-rose-500 dark:text-rose-400" />
          <span>{error}</span>
        </div>
      )}

      {saved && !onSuccess && (
        <div
          role="status"
          className="flex items-center gap-2.5 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-700 dark:border-emerald-500/30 dark:bg-emerald-500/10 dark:text-emerald-200"
        >
          <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-500 dark:text-emerald-400" />
          <span>{t(language, "profileSaved")}</span>
        </div>
      )}

      {/* Avatar Upload */}
      <div className="flex flex-col sm:flex-row sm:items-center gap-4 pb-2 border-b border-slate-200 dark:border-white/10">
        <div className="relative flex h-20 w-20 shrink-0 items-center justify-center overflow-hidden rounded-2xl border border-slate-200 bg-slate-100 dark:border-white/15 dark:bg-slate-800">
          {avatarUrl && !avatarError ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={avatarUrl}
              alt={name || "Avatar"}
              onError={() => setAvatarError(true)}
              className="h-full w-full object-cover"
            />
          ) : (
            <UserIcon className="h-8 w-8 text-slate-400" />
          )}
        </div>
        <div className="space-y-2">
          <p className="text-sm font-medium text-slate-900 dark:text-white">
            {t(language, "profileAvatar")}
          </p>
          <div className="flex flex-wrap items-center gap-2">
            <input
              ref={fileInputRef}
              type="file"
              accept="image/*"
              onChange={handleFileChange}
              className="hidden"
            />
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 transition-colors hover:bg-slate-50 dark:border-white/15 dark:bg-white/[0.06] dark:text-slate-200 dark:hover:bg-white/[0.1]"
            >
              <Camera className="h-3.5 w-3.5" />
              <span>Upload Photo</span>
            </button>
            {avatarUrl && (
              <button
                type="button"
                onClick={() => setAvatarUrl("")}
                className="inline-flex items-center gap-1 rounded-lg border border-rose-200 bg-rose-50 px-2.5 py-1.5 text-xs font-medium text-rose-600 hover:bg-rose-100 dark:border-rose-500/30 dark:bg-rose-500/10 dark:text-rose-300"
              >
                <Trash2 className="h-3.5 w-3.5" />
                <span>Remove</span>
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Core Fields */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div>
          <label htmlFor="profile-name" className={labelClass}>
            {t(language, "profileName")} *
          </label>
          <input
            id="profile-name"
            type="text"
            required
            value={name}
            onChange={(e) => setName(e.target.value)}
            className={inputClass}
          />
        </div>

        <div>
          <label htmlFor="profile-email" className={labelClass}>
            {t(language, "profileEmail")}
          </label>
          <input
            id="profile-email"
            type="email"
            value={initialUser.email}
            readOnly
            disabled
            className="w-full cursor-not-allowed rounded-xl border border-slate-200 bg-slate-100 px-3.5 py-2.5 text-sm text-slate-500 dark:border-white/10 dark:bg-white/[0.03] dark:text-slate-400"
          />
        </div>

        <div>
          <label htmlFor="profile-gender" className={labelClass}>
            {t(language, "profileGender")}
          </label>
          <select
            id="profile-gender"
            value={gender}
            onChange={(e) => setGender(e.target.value)}
            className={selectClass}
          >
            <option value="" className={optionClass}>Select gender</option>
            {GENDERS.map((g) => (
              <option key={g} value={g} className={optionClass}>
                {g}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label htmlFor="profile-phone" className={labelClass}>
            {t(language, "profilePhone")}
          </label>
          <input
            id="profile-phone"
            type="tel"
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
            placeholder="+91 98765 43210"
            className={inputClass}
          />
        </div>

        <div>
          <label htmlFor="profile-type" className={labelClass}>
            {t(language, "profileAccountType")}
          </label>
          <select
            id="profile-type"
            value={accountType}
            onChange={(e) => setAccountType(e.target.value)}
            className={selectClass}
          >
            {ACCOUNT_TYPES.map((type) => (
              <option key={type.value} value={type.value} className={optionClass}>
                {type.label}
              </option>
            ))}
          </select>
        </div>

        {showCompanyField && (
          <div>
            <label htmlFor="profile-company" className={labelClass}>
              {t(language, "profileCompanyName")}
            </label>
            <input
              id="profile-company"
              type="text"
              value={companyName}
              onChange={(e) => setCompanyName(e.target.value)}
              placeholder="Acme Technologies"
              className={inputClass}
            />
          </div>
        )}
      </div>

      {/* Location Fields */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <div>
          <label htmlFor="profile-country" className={labelClass}>
            {t(language, "profileCountry")}
          </label>
          <select
            id="profile-country"
            value={country}
            onChange={(e) => handleCountryChange(e.target.value)}
            className={selectClass}
          >
            {countries.map((c) => (
              <option key={c} value={c} className={optionClass}>
                {c}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label htmlFor="profile-state" className={labelClass}>
            {t(language, "profileState")}
          </label>
          <select
            id="profile-state"
            value={stateVal}
            onChange={(e) => handleStateChange(e.target.value)}
            className={selectClass}
          >
            {availableStates.map((s) => (
              <option key={s} value={s} className={optionClass}>
                {s}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label htmlFor="profile-city" className={labelClass}>
            {t(language, "profileCity")}
          </label>
          <select
            id="profile-city"
            value={city}
            onChange={(e) => setCity(e.target.value)}
            className={selectClass}
          >
            {availableCities.map((c) => (
              <option key={c} value={c} className={optionClass}>
                {c}
              </option>
            ))}
          </select>
        </div>
      </div>

      <div>
        <label htmlFor="profile-address" className={labelClass}>
          {t(language, "profileAddress")}
        </label>
        <input
          id="profile-address"
          type="text"
          value={address}
          onChange={(e) => setAddress(e.target.value)}
          placeholder="Street, Area, Postal Code"
          className={inputClass}
        />
      </div>

      <div className="flex justify-end pt-2">
        <button
          type="submit"
          disabled={saving}
          className="inline-flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-indigo-600 via-violet-600 to-cyan-500 px-6 py-2.5 text-sm font-semibold text-white shadow-md shadow-indigo-500/20 transition-all hover:brightness-110 focus:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400 disabled:opacity-60"
        >
          {saving ? (
            <>
              <Loader2 className="h-4 w-4 animate-spin" />
              <span>{t(language, "profileSaving")}</span>
            </>
          ) : (
            <span>{submitLabel || t(language, "profileSave")}</span>
          )}
        </button>
      </div>
    </form>
  );
}
