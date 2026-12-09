import React, { useMemo, useRef, useState } from 'react';
import { QRCodeCanvas } from 'qrcode.react';
import {
  AlertTriangle,
  Check,
  Copy,
  Download,
  ExternalLink,
  Globe,
  Info,
  X,
} from 'lucide-react';
import { loadSavedPublicUrl, savePublicUrl } from '../utils/storage';

interface QrShareModalProps {
  isOpen: boolean;
  onClose: () => void;
}

function isTemporaryOrLocalUrl(urlString: string): boolean {
  try {
    const parsed = new URL(urlString);
    const host = parsed.hostname.toLowerCase();
    return (
      host === 'localhost' ||
      host === '127.0.0.1' ||
      host.startsWith('192.168.') ||
      host.startsWith('10.') ||
      host.includes('ais-dev-') ||
      host.includes('ais-pre-') ||
      host.includes('webcontainer') ||
      host.includes('stackblitz') ||
      host.includes('codesandbox')
    );
  } catch {
    return true;
  }
}

export const QrShareModal: React.FC<QrShareModalProps> = ({ isOpen, onClose }) => {
  const currentOrigin =
    typeof window !== 'undefined' ? window.location.origin : '';
  const currentIsTemp = isTemporaryOrLocalUrl(currentOrigin);

  const [publicUrlInput, setPublicUrlInput] = useState<string>(() => {
    const stored = loadSavedPublicUrl();
    if (stored) return stored;
    return currentIsTemp ? '' : currentOrigin;
  });

  const [copied, setCopied] = useState(false);
  const [showDeployGuide, setShowDeployGuide] = useState(currentIsTemp);
  const qrWrapperRef = useRef<HTMLDivElement>(null);

  const validation = useMemo(() => {
    const trimmed = publicUrlInput.trim();
    if (!trimmed) {
      return {
        valid: false,
        reason: 'Enter your deployed public HTTPS URL to generate a classroom QR code.',
      };
    }
    try {
      const parsed = new URL(trimmed);
      if (parsed.protocol !== 'https:' && parsed.protocol !== 'http:') {
        return { valid: false, reason: 'URL must start with https://' };
      }
      if (isTemporaryOrLocalUrl(trimmed)) {
        return {
          valid: false,
          reason:
            'This looks like a temporary preview or localhost URL. Deploy the app first and paste the permanent public URL.',
        };
      }
      return { valid: true, cleanUrl: parsed.toString() };
    } catch {
      return {
        valid: false,
        reason: 'Please enter a valid web address (e.g., https://vennify-class.vercel.app).',
      };
    }
  }, [publicUrlInput]);

  if (!isOpen) return null;

  const handleUrlChange = (val: string) => {
    setPublicUrlInput(val);
    savePublicUrl(val.trim());
  };

  const handleCopy = async () => {
    if (!validation.valid || !validation.cleanUrl) return;
    try {
      await navigator.clipboard.writeText(validation.cleanUrl);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // clipboard blocked fallback ignored
    }
  };

  const handleDownloadQr = () => {
    if (!validation.valid || !qrWrapperRef.current) return;
    const canvas = qrWrapperRef.current.querySelector('canvas');
    if (!canvas) return;
    const url = canvas.toDataURL('image/png');
    const a = document.createElement('a');
    a.href = url;
    a.download = 'vennify-classroom-qr.png';
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-black/50 backdrop-blur-xs flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="qr-modal-title"
    >
      <div className="w-full max-w-2xl rounded-2xl bg-[#FBF8F1] border border-[#164232]/20 shadow-xl overflow-hidden max-h-[90vh] flex flex-col">
        {/* Header */}
        <div className="px-6 py-4 bg-white border-b border-[#164232]/12 flex items-center justify-between">
          <div>
            <h2
              id="qr-modal-title"
              className="font-display text-xl font-bold text-[#164232]"
            >
              Classroom Access &amp; QR Code
            </h2>
            <p className="text-xs text-[#4A5E52] mt-0.5">
              Students scan to open VENNIFY directly on phones, iPads, or laptops without
              logging in.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close modal"
            className="w-9 h-9 rounded-xl border border-[#164232]/15 flex items-center justify-center text-[#344B3E] hover:bg-[#F3EFE4] cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-6 overflow-y-auto studio-scroll space-y-5">
          {currentIsTemp && (
            <div className="p-4 rounded-xl bg-[#FEF7E6] border border-[#C9942D]/45 flex gap-3 text-sm text-[#543B0B]">
              <AlertTriangle className="w-5 h-5 text-[#B57B14] shrink-0 mt-0.5" />
              <div>
                <p className="font-semibold">Temporary Preview Detected</p>
                <p className="mt-1 text-xs leading-relaxed">
                  You are currently viewing a temporary preview or local environment (
                  <span className="font-mono break-all">{currentOrigin}</span>). To share a
                  working QR code with students, deploy VENNIFY to a permanent public URL
                  (such as Vercel, Netlify, or GitHub Pages) and enter that public URL
                  below.
                </p>
              </div>
            </div>
          )}

          {/* Public URL Input */}
          <div>
            <label
              htmlFor="deployed-public-url"
              className="block text-xs font-semibold text-[#164232] mb-1.5"
            >
              Deployed Public Website URL
            </label>
            <div className="flex flex-col sm:flex-row gap-2">
              <div className="relative flex-1">
                <Globe className="w-4 h-4 text-[#5C6F63] absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  id="deployed-public-url"
                  type="url"
                  value={publicUrlInput}
                  onChange={(e) => handleUrlChange(e.target.value)}
                  placeholder="https://vennify-english.vercel.app"
                  className="w-full pl-10 pr-3.5 py-2.5 rounded-xl border border-[#164232]/20 bg-white text-sm text-[#17261E] placeholder:text-[#88998E] focus:outline-none focus:ring-2 focus:ring-[#1E5631]/30"
                />
              </div>
              {!currentIsTemp && (
                <button
                  type="button"
                  onClick={() => handleUrlChange(currentOrigin)}
                  className="px-3.5 py-2.5 rounded-xl border border-[#164232]/20 bg-white text-xs font-semibold text-[#164232] hover:bg-[#F3EFE4] whitespace-nowrap cursor-pointer"
                >
                  Use Current Site
                </button>
              )}
            </div>
            {!validation.valid && (
              <p className="mt-2 text-xs text-[#B92B27] font-medium">
                {validation.reason}
              </p>
            )}
          </div>

          {/* Real QR Code Display */}
          <div className="rounded-2xl bg-white border border-[#164232]/15 p-5 flex flex-col sm:flex-row items-center gap-6">
            <div
              ref={qrWrapperRef}
              className="w-48 h-48 rounded-xl border border-[#164232]/12 bg-white flex items-center justify-center p-3 shrink-0"
            >
              {validation.valid && validation.cleanUrl ? (
                <QRCodeCanvas
                  value={validation.cleanUrl}
                  size={168}
                  level="M"
                  fgColor="#164232"
                  bgColor="#FFFFFF"
                  includeMargin={false}
                />
              ) : (
                <div className="text-center px-3">
                  <p className="text-xs font-semibold text-[#5C6F63]">
                    QR Code Waiting for Public URL
                  </p>
                  <p className="text-[11px] text-[#788A7E] mt-1">
                    Paste your permanent https:// link above to generate a scannable QR
                    code.
                  </p>
                </div>
              )}
            </div>

            <div className="flex-1 text-center sm:text-left">
              <h3 className="font-display text-base font-semibold text-[#164232]">
                Student Quick-Join Instructions
              </h3>
              <ol className="mt-2 space-y-1.5 text-xs text-[#4A5E52] list-decimal list-inside">
                <li>Open your phone or iPad camera and point at the QR code.</li>
                <li>Tap the link — VENNIFY opens directly with no sign-up required.</li>
                <li>Create your own Venn Diagram and download PNG or PDF to submit.</li>
              </ol>

              <div className="mt-4 flex flex-wrap items-center justify-center sm:justify-start gap-2.5">
                <button
                  type="button"
                  disabled={!validation.valid}
                  onClick={handleDownloadQr}
                  className="px-4 py-2 rounded-xl bg-[#164232] text-white text-xs font-semibold hover:bg-[#1E5631] disabled:opacity-40 disabled:cursor-not-allowed flex items-center gap-1.5 cursor-pointer"
                >
                  <Download className="w-3.5 h-3.5" />
                  <span>Download QR PNG</span>
                </button>
                <button
                  type="button"
                  disabled={!validation.valid}
                  onClick={handleCopy}
                  className="px-4 py-2 rounded-xl border border-[#164232]/20 bg-white text-[#164232] text-xs font-semibold hover:bg-[#F3EFE4] disabled:opacity-40 disabled:cursor-not-allowed flex items-center gap-1.5 cursor-pointer"
                >
                  {copied ? (
                    <>
                      <Check className="w-3.5 h-3.5 text-[#1E5631]" />
                      <span>Copied Link</span>
                    </>
                  ) : (
                    <>
                      <Copy className="w-3.5 h-3.5" />
                      <span>Copy URL</span>
                    </>
                  )}
                </button>
                {validation.valid && validation.cleanUrl && (
                  <a
                    href={validation.cleanUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="px-3 py-2 rounded-xl text-xs font-medium text-[#1E5631] hover:underline flex items-center gap-1"
                  >
                    <span>Test Link</span>
                    <ExternalLink className="w-3.5 h-3.5" />
                  </a>
                )}
              </div>
            </div>
          </div>

          {/* Hosting Instructions */}
          <div className="rounded-xl border border-[#164232]/15 bg-white">
            <button
              type="button"
              onClick={() => setShowDeployGuide((v) => !v)}
              className="w-full px-4 py-3 flex items-center justify-between text-left cursor-pointer"
            >
              <span className="flex items-center gap-2 text-xs font-semibold text-[#164232]">
                <Info className="w-4 h-4 text-[#C9942D]" />
                <span>How to Host VENNIFY Publicly (Free &amp; No Student Login)</span>
              </span>
              <span className="text-xs text-[#5C6F63]">
                {showDeployGuide ? 'Hide' : 'Show'}
              </span>
            </button>
            {showDeployGuide && (
              <div className="px-4 pb-4 pt-1 border-t border-[#164232]/10 text-xs text-[#3D5245] space-y-2 leading-relaxed">
                <p>
                  VENNIFY runs completely in the student’s browser using local storage—no
                  database or paid API is needed. You can host it for free on any static
                  host:
                </p>
                <ol className="list-decimal list-inside space-y-1">
                  <li>
                    <strong>Vercel / Netlify:</strong> Connect your project repository (or
                    run <code className="px-1 py-0.5 bg-[#F3EFE4] rounded">npm run build</code>{' '}
                    and upload the <code className="px-1 py-0.5 bg-[#F3EFE4] rounded">dist/</code>{' '}
                    folder). Set public access with no password protection.
                  </li>
                  <li>
                    <strong>GitHub Pages / Cloudflare Pages:</strong> Deploy the built{' '}
                    <code className="px-1 py-0.5 bg-[#F3EFE4] rounded">dist/</code> static
                    bundle to get a permanent <code className="px-1 py-0.5 bg-[#F3EFE4] rounded">https://</code>{' '}
                    domain.
                  </li>
                  <li>
                    <strong>Generate Classroom QR:</strong> Paste your permanent deployed
                    URL into the field above and download the QR code to display on your
                    classroom slide or worksheet.
                  </li>
                </ol>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
