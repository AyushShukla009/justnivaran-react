import { useState } from "react";
import { useLocation } from "react-router-dom";
import neutralsData from "../data/neutrals.json";

const ROLES = ["Arbitrator", "Mediator", "Conciliator"];

/**
 * Public roster of JustNivaran neutrals.
 *
 * Data source: src/data/neutrals.json
 * Only entries with consent_confirmed === true are shown publicly.
 * Unconsented entries are visible only in local development or when the URL carries ?preview=1.
 */
function getNeutralRoles(n) {
  if (Array.isArray(n?.roles)) {
    return n.roles.filter((r) => ROLES.includes(r));
  }
  if (n?.role && ROLES.includes(n.role)) {
    return [n.role];
  }
  return [];
}

function isValidEntry(n) {
  return (
    n &&
    typeof n.name === "string" &&
    n.name.trim() !== "" &&
    (getNeutralRoles(n).length > 0 || n.role === "Panel Neutral")
  );
}

function initials(name) {
  const cleaned = String(name || "")
    .replace(/^(?:Mr\.|Ms\.|Mrs\.|Dr\.|Justice|Shri|Smt\.)\s+/i, "")
    .replace(/[^A-Za-z\s]/g, " ")
    .split(/\s+/)
    .filter(Boolean);
  if (cleaned.length === 0) return "JN";
  if (cleaned.length === 1) return cleaned[0][0].toUpperCase();
  return `${cleaned[0][0]}${cleaned[cleaned.length - 1][0]}`.toUpperCase();
}

function NeutralProfileRow({ neutral, isPreview }) {
  const [photoFailed, setPhotoFailed] = useState(false);
  const showPhoto = Boolean(neutral.photo) && !photoFailed;
  const roles = getNeutralRoles(neutral);
  const displayBadges = roles.length > 0 ? roles : ["Panel Neutral"];

  return (
    <article
      className="neutral-profile-row"
      style={isPreview ? { borderLeft: "3px dashed #d19a34", paddingLeft: "16px" } : undefined}
    >
      {showPhoto ? (
        <div className="neutral-photo-frame">
          <img
            src={neutral.photo}
            alt={neutral.name}
            loading="lazy"
            width="144"
            height="164"
            onError={() => setPhotoFailed(true)}
          />
        </div>
      ) : (
        <div className="neutral-monogram-frame" aria-hidden="true">
          <span style={{ fontSize: "34px", fontWeight: 600, letterSpacing: "0.04em", lineHeight: 1 }}>
            {initials(neutral.name)}
          </span>
          <span
            style={{
              fontFamily: "var(--mono)",
              fontSize: "9.5px",
              letterSpacing: "0.1em",
              textTransform: "uppercase",
              color: "rgba(255, 255, 255, 0.62)"
            }}
          >
            JustNivaran
          </span>
        </div>
      )}

      <div style={{ flex: 1, minWidth: 0 }}>
        <div style={{ display: "flex", flexWrap: "wrap", alignItems: "center", gap: "10px", marginBottom: "10px" }}>
          <h2
            style={{
              fontFamily: "var(--serif, Georgia, serif)",
              fontSize: "21px",
              fontWeight: 700,
              margin: 0,
              color: "var(--ink)",
              lineHeight: 1.25
            }}
          >
            {neutral.name}
          </h2>

          <div style={{ display: "flex", flexWrap: "wrap", gap: "6px" }}>
            {displayBadges.map((badge) => (
              <span
                key={badge}
                style={{
                  display: "inline-block",
                  fontFamily: "var(--mono)",
                  fontSize: "10.5px",
                  textTransform: "uppercase",
                  letterSpacing: "0.06em",
                  padding: "3px 9px",
                  borderRadius: "4px",
                  background: "rgba(209, 154, 52, 0.14)",
                  border: "1px solid rgba(209, 154, 52, 0.35)",
                  color: "var(--gold-deep)",
                  fontWeight: 700
                }}
              >
                {badge}
              </span>
            ))}
          </div>
        </div>

        <div style={{ display: "flex", flexDirection: "column", gap: "8px", fontSize: "14.5px", lineHeight: 1.65, color: "#2D3F57" }}>
          {neutral.qualifications && (
            <p style={{ margin: 0 }}>
              <strong style={{ color: "var(--ink)", fontWeight: 700 }}>Qualifications : </strong>
              <span>{neutral.qualifications}</span>
            </p>
          )}
          {neutral.experience && (
            <p style={{ margin: 0 }}>
              <strong style={{ color: "var(--ink)", fontWeight: 700 }}>Experience : </strong>
              <span>{neutral.experience}</span>
            </p>
          )}
          {!neutral.qualifications && !neutral.experience && neutral.profile && (
            <p style={{ margin: 0 }}>{neutral.profile}</p>
          )}
        </div>

        {isPreview && (
          <div style={{ marginTop: "8px", fontFamily: "var(--mono)", fontSize: "11px", color: "#b45309", fontWeight: 700 }}>
            PREVIEW — consent not confirmed, not shown publicly
          </div>
        )}
      </div>
    </article>
  );
}

export default function OurNeutrals() {
  const location = useLocation();
  const [roleFilter, setRoleFilter] = useState("All");

  const previewMode =
    import.meta.env.DEV || new URLSearchParams(location.search).get("preview") === "1";

  const all = (Array.isArray(neutralsData) ? neutralsData : []).filter(isValidEntry);
  const visible = all.filter((n) => n.consent_confirmed === true || previewMode);
  const filtered =
    roleFilter === "All"
      ? visible
      : visible.filter((n) => getNeutralRoles(n).includes(roleFilter));

  return (
    <main className="wrap" style={{ paddingBlock: "48px 90px", maxWidth: "1080px" }}>
      <p className="eyebrow">
        <b>Panel Registry</b> Our Neutrals
      </p>
      <h1 style={{ marginBottom: "14px" }}>Our Neutrals</h1>
      <p className="lede" style={{ marginBottom: "28px", maxWidth: "820px" }}>
        Arbitrators, Mediators and Conciliators on the JustNivaran panel. Profiles are published only with each neutral&rsquo;s confirmed consent.
      </p>

      {previewMode && all.some((n) => n.consent_confirmed !== true) && (
        <div
          role="note"
          style={{
            background: "#fffbeb",
            border: "1px solid #f59e0b",
            borderRadius: "6px",
            padding: "12px 16px",
            fontSize: "13px",
            color: "#92400e",
            marginBottom: "24px"
          }}
        >
          <strong>Preview mode:</strong> entries without confirmed consent are shown here for layout review only. Public visitors see only neutrals with <code>consent_confirmed: true</code>.
        </div>
      )}

      <div role="group" aria-label="Filter neutrals by role" style={{ display: "flex", flexWrap: "wrap", gap: "8px", marginBottom: "28px" }}>
        {["All", ...ROLES].map((r) => {
          const active = roleFilter === r;
          const count =
            r === "All"
              ? visible.length
              : visible.filter((n) => getNeutralRoles(n).includes(r)).length;
          return (
            <button
              key={r}
              type="button"
              aria-pressed={active}
              onClick={() => setRoleFilter(r)}
              style={{
                background: active ? "var(--ink)" : "var(--paper-hi)",
                color: active ? "#ffffff" : "var(--ink)",
                border: active ? "1px solid var(--ink)" : "1px solid var(--line)",
                padding: "8px 16px",
                borderRadius: "4px",
                fontSize: "13px",
                fontFamily: "var(--mono)",
                fontWeight: active ? 600 : 400,
                cursor: "pointer"
              }}
            >
              {r === "All" ? "All" : `${r}s`} ({count})
            </button>
          );
        })}
      </div>

      {filtered.length > 0 ? (
        <div className="neutrals-roster">
          {filtered.map((n, i) => (
            <NeutralProfileRow
              key={n.id || `${n.name}-${i}`}
              neutral={n}
              isPreview={n.consent_confirmed !== true}
            />
          ))}
        </div>
      ) : (
        <div
          style={{
            background: "var(--paper-hi)",
            border: "1px solid var(--line)",
            borderRadius: "8px",
            padding: "36px 24px",
            textAlign: "center",
            color: "var(--slate)",
            fontSize: "14.5px"
          }}
        >
          {visible.length === 0
            ? "The JustNivaran panel is being finalised. Neutral profiles will be published here once consent is confirmed."
            : `No ${roleFilter.toLowerCase()}s are listed yet.`}
        </div>
      )}
    </main>
  );
}
