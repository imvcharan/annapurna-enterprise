import { ImageResponse } from "next/og";

export const alt =
  "Annapurna Enterprises - NGO supplies, CSR programmes, and relief logistics across India";
export const size = {
  width: 1200,
  height: 630,
};
export const contentType = "image/png";

export default function OpenGraphImage() {
  return new ImageResponse(
    (
      <div
        style={{
          display: "flex",
          width: "100%",
          height: "100%",
          padding: "58px 68px",
          background:
            "linear-gradient(135deg, #f5f8f2 0%, #ffffff 58%, #e8f2df 100%)",
          color: "#30343b",
          fontFamily: "Arial, Helvetica, sans-serif",
          position: "relative",
        }}
      >
        <div
          style={{
            display: "flex",
            width: 16,
            height: "100%",
            borderRadius: 16,
            background: "linear-gradient(180deg, #85bf36, #17653a)",
            marginRight: 40,
          }}
        />
        <div
          style={{
            display: "flex",
            flexDirection: "column",
            justifyContent: "space-between",
            flex: 1,
          }}
        >
          <div style={{ display: "flex", flexDirection: "column" }}>
            <div
              style={{
                display: "flex",
                alignItems: "center",
                gap: 18,
                color: "#17653a",
                fontSize: 24,
                fontWeight: 700,
                letterSpacing: 1.5,
              }}
            >
              <span
                style={{
                  display: "flex",
                  width: 56,
                  height: 56,
                  alignItems: "center",
                  justifyContent: "center",
                  borderRadius: 28,
                  background: "#17653a",
                  color: "#ffffff",
                  fontSize: 23,
                  letterSpacing: -2,
                }}
              >
                AE
              </span>
              ANNAPURNA ENTERPRISES
            </div>
            <div
              style={{
                display: "flex",
                flexDirection: "column",
                marginTop: 38,
                fontSize: 67,
                fontWeight: 700,
                letterSpacing: -3,
                lineHeight: 1.04,
                color: "#0f4f2f",
              }}
            >
              <span>Empowering</span>
              <span style={{ color: "#328d3f" }}>social impact.</span>
            </div>
            <div
              style={{
                display: "flex",
                maxWidth: 790,
                marginTop: 18,
                color: "#4a514c",
                fontSize: 25,
                lineHeight: 1.35,
              }}
            >
              NGO supplies, CSR programmes, and reliable relief logistics
              across India.
            </div>
          </div>
          <div style={{ display: "flex", gap: 16 }}>
            {[
              ["22+", "states covered"],
              ["50+", "NGO partnerships"],
              ["1,00,000+", "kits delivered"],
            ].map(([value, label]) => (
              <div
                key={label}
                style={{
                  display: "flex",
                  flexDirection: "column",
                  minWidth: label === "kits delivered" ? 205 : 185,
                  padding: "13px 19px",
                  border: "1px solid #dfe7dd",
                  borderRadius: 16,
                  background: "#ffffff",
                }}
              >
                <span
                  style={{
                    color: "#17653a",
                    fontSize: 28,
                    fontWeight: 700,
                  }}
                >
                  {value}
                </span>
                <span style={{ color: "#6c756e", fontSize: 15 }}>{label}</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    ),
    size,
  );
}
