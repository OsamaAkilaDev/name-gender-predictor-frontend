"use client";

import { useState } from "react";

export default function GenderPredictionPage() {
  const [name, setName] = useState("");
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<{
    name: string;
    gender: string;
    confidence: number;
  } | null>(null);
  const [isArabic, setIsArabic] = useState(false);
  const [error, setError] = useState("");

  const messages = {
    english: {
      male: "Dear Sir, thank you for choosing our services. We appreciate your trust and look forward to assisting you with any inquiries. Our team is committed to providing you with prompt and professional support at all times.",
      female:
        "Dear Madam, thank you for choosing our services. We appreciate your trust and look forward to assisting you with any inquiries. Our team is committed to providing you with prompt and professional support at all times.",
    },
    arabic: {
      male: "السيد العزيز، نشكرك على اختيارك لخدماتنا. نقدر ثقتك بنا ونتطلع إلى مساعدتك في أي استفسارات. يلتزم فريقنا بتقديم دعم مهني وسريع في جميع الأوقات.",
      female:
        "السيدة العزيزة، نشكرك على اختيارك لخدماتنا. نقدر ثقتك بنا ونتطلع إلى مساعدتك في أي استفسارات. يلتزم فريقنا بتقديم دعم مهني وسريع في جميع الأوقات.",
    },
  };

  const predictGender = async () => {
    if (!name.trim()) {
      setError("Please enter a name");
      return;
    }

    setLoading(true);
    setError("");
    setResult(null);

    try {
      const response = await fetch(
        `https://osamaakila-nametogenderclassifier.hf.space/gender?name=${encodeURIComponent(name.trim())}`,
      );

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      const data = await response.json();

      // Validate response data
      if (!data || typeof data !== "object") {
        throw new Error("Invalid response format");
      }

      if (
        !data.gender ||
        (data.gender !== "Male" && data.gender !== "Female")
      ) {
        throw new Error("Invalid gender value in response");
      }

      if (
        typeof data.confidence !== "number" ||
        data.confidence < 0 ||
        data.confidence > 100
      ) {
        throw new Error("Invalid confidence value in response");
      }

      setResult({
        name: name.trim(),
        gender: data.gender,
        confidence: data.confidence,
      });
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Failed to fetch gender prediction. Please try again.",
      );
      console.error(err);
      setResult(null);
    } finally {
      setLoading(false);
    }
  };

  const getCustomerMessage = () => {
    if (!result || !result.gender) return "";

    const lang = isArabic ? "arabic" : "english";
    const genderKey =
      result.gender.toLowerCase() === "male" ? "male" : "female";

    return messages[lang]?.[genderKey] ?? "";
  };

  return (
    <div className="min-h-screen bg-[var(--color-shade-900)] text-[var(--color-shade-500)] p-8">
      <div className="max-w-3xl mx-auto">
        {/* Header */}
        <div className="text-center mb-12">
          <h1 className="text-4xl font-bold text-[var(--color-cyanora-500)] mb-3">
            Gender Prediction AI Model
          </h1>
          <p className="text-[var(--color-shade-600)]">
            Enter a name to predict gender with confidence analysis
          </p>
        </div>

        {/* Input Section */}
        <div className="bg-[var(--color-shade-800)] rounded-lg p-6 mb-6 border border-[var(--color-shade-700)]">
          <div className="flex gap-3">
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              onKeyPress={(e) => e.key === "Enter" && predictGender()}
              placeholder="Enter a name..."
              className="flex-1 bg-[var(--color-shade-750)] border border-[var(--color-shade-650)] rounded px-4 py-3 text-[var(--color-shade-500)] placeholder-[var(--color-shade-600)] focus:outline-none focus:border-[var(--color-cyanora-600)] transition-colors"
            />
            <button
              onClick={predictGender}
              disabled={loading}
              className="bg-[var(--color-cyanora-600)] hover:bg-[var(--color-cyanora-700)] disabled:bg-[var(--color-shade-650)] disabled:cursor-not-allowed text-white px-8 py-3 rounded font-medium transition-colors"
            >
              {loading ? "Analyzing..." : "Predict"}
            </button>
          </div>

          {error && (
            <p className="text-[var(--color-rednor-700)] text-sm">{error}</p>
          )}
        </div>

        {/* Results Section */}
        {result && (
          <div className="space-y-6">
            {/* Gender Result Card */}
            <div className="bg-[var(--color-shade-800)] rounded-lg p-6 border border-[var(--color-shade-700)]">
              <h2 className="text-xl font-semibold text-[var(--color-cyanora-500)] mb-4">
                Prediction Results
              </h2>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
                <div className="bg-[var(--color-shade-750)] rounded p-4">
                  <p className="text-[var(--color-shade-600)] text-sm mb-1">
                    Name
                  </p>
                  <p className="text-lg font-semibold capitalize">
                    {result?.name ?? "N/A"}
                  </p>
                </div>

                <div className="bg-[var(--color-shade-750)] rounded p-4">
                  <p className="text-[var(--color-shade-600)] text-sm mb-1">
                    Gender
                  </p>
                  <p className="text-lg font-semibold">
                    {result?.gender === "Male"
                      ? "♂ Male"
                      : result?.gender === "Female"
                        ? "♀ Female"
                        : "Unknown"}
                  </p>
                </div>

                <div className="bg-[var(--color-shade-750)] rounded p-4">
                  <p className="text-[var(--color-shade-600)] text-sm mb-1">
                    Confidence
                  </p>
                  <p className="text-lg font-semibold">
                    {result?.confidence?.toFixed(1) ?? "0.0"}%
                  </p>
                </div>
              </div>

              {/* Confidence Bar */}
              <div className="mb-2">
                <div className="bg-[var(--color-shade-750)] rounded-full h-3 overflow-hidden">
                  <div
                    className="bg-gradient-to-r from-[var(--color-cyanora-700)] to-[var(--color-cyanora-500)] h-full transition-all duration-500 rounded-full"
                    style={{ width: `${result?.confidence ?? 0}%` }}
                  />
                </div>
              </div>
            </div>

            {/* Customer Service Message Card */}
            <div className="bg-[var(--color-shade-800)] rounded-lg p-6 border border-[var(--color-shade-700)]">
              <div className="flex justify-between items-center mb-4">
                <h2 className="text-xl font-semibold text-[var(--color-cyanora-500)]">
                  Customer Service Message
                </h2>

                {/* Language Switch */}
                <div className="flex items-center gap-2 bg-[var(--color-shade-750)] rounded-full p-1">
                  <button
                    onClick={() => setIsArabic(false)}
                    className={`px-4 py-1.5 rounded-full text-sm font-medium transition-all ${
                      !isArabic
                        ? "bg-[var(--color-cyanora-600)] text-white"
                        : "text-[var(--color-shade-600)] hover:text-[var(--color-shade-500)]"
                    }`}
                  >
                    English
                  </button>
                  <button
                    onClick={() => setIsArabic(true)}
                    className={`px-4 py-1.5 rounded-full text-sm font-medium transition-all ${
                      isArabic
                        ? "bg-[var(--color-cyanora-600)] text-white"
                        : "text-[var(--color-shade-600)] hover:text-[var(--color-shade-500)]"
                    }`}
                  >
                    العربية
                  </button>
                </div>
              </div>

              <div
                className="bg-[var(--color-shade-750)] rounded-lg p-5 text-[var(--color-shade-500)] leading-relaxed"
                dir={isArabic ? "rtl" : "ltr"}
              >
                {getCustomerMessage()}
              </div>
            </div>
          </div>
        )}

        {/* Info Footer */}
        <div className="text-center mt-12 text-[var(--color-shade-600)] text-md">
          <p>Made by Osama Mahmoud Akila</p>
        </div>
      </div>
    </div>
  );
}
