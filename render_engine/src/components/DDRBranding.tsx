import React from "react";
import { interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import type { BrandConfig, ProductInfo } from "../types/timeline";

export function formatArs(amount: number): string {
  return `$${Math.round(amount)
    .toString()
    .replace(/\B(?=(\d{3})+(?!\d))/g, ".")}`;
}

export interface DDRWatermarkProps {
  brand: BrandConfig;
}

export const DDRWatermark: React.FC<DDRWatermarkProps> = ({ brand }) => {
  const frame = useCurrentFrame();
  const { fps, width, height } = useVideoConfig();
  const isVertical = height > width;

  const enter = spring({
    frame,
    fps,
    config: { damping: 20, stiffness: 160 },
  });

  return (
    <div
      style={{
        position: "absolute",
        top: isVertical ? 64 : 40,
        left: isVertical ? 48 : 48,
        right: isVertical ? 48 : 48,
        display: "flex",
        alignItems: "center",
        justifyContent: "space-between",
        opacity: enter,
        transform: `translateY(${interpolate(enter, [0, 1], [-14, 0])}px)`,
        zIndex: 50,
        pointerEvents: "none",
        fontFamily: "system-ui, -apple-system, 'Segoe UI', Roboto, sans-serif",
      }}
    >
      <div
        style={{
          display: "flex",
          alignItems: "center",
          gap: 12,
          padding: "10px 18px",
          borderRadius: 999,
          background: "rgba(7, 10, 18, 0.72)",
          border: "1px solid rgba(255, 255, 255, 0.14)",
          boxShadow: "0 10px 24px -10px rgba(0, 0, 0, 0.8)",
        }}
      >
        <div
          style={{
            width: 34,
            height: 34,
            borderRadius: 10,
            background: `linear-gradient(135deg, ${brand.accentColor}, ${brand.secondaryAccent})`,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            fontWeight: 900,
            fontSize: 15,
            color: "#05070D",
            letterSpacing: "-0.04em",
          }}
        >
          {brand.logoText}
        </div>
        <div style={{ display: "flex", flexDirection: "column" }}>
          <span
            style={{
              fontSize: 18,
              fontWeight: 800,
              color: "#FFFFFF",
              letterSpacing: "0.02em",
              lineHeight: 1.1,
            }}
          >
            {brand.name}
          </span>
          <span
            style={{
              fontSize: 12,
              fontWeight: 600,
              color: brand.accentColor,
              letterSpacing: "0.06em",
              textTransform: "uppercase",
            }}
          >
            {brand.handle}
          </span>
        </div>
      </div>

      <div
        style={{
          padding: "8px 16px",
          borderRadius: 999,
          background: "rgba(7, 10, 18, 0.68)",
          border: `1px solid ${brand.accentColor}55`,
          fontSize: 13,
          fontWeight: 700,
          letterSpacing: "0.08em",
          textTransform: "uppercase",
          color: "#E2E8F0",
        }}
      >
        HARDWARE OFICIAL
      </div>
    </div>
  );
};

export interface DDRPriceBadgeProps {
  product: ProductInfo;
  brand: BrandConfig;
}

export const DDRPriceBadge: React.FC<DDRPriceBadgeProps> = ({
  product,
  brand,
}) => {
  const frame = useCurrentFrame();
  const { fps, width, height } = useVideoConfig();
  const isVertical = height > width;
  const isLandscape = width > height;

  const enter = spring({
    frame: frame - 8,
    fps,
    config: { damping: 16, stiffness: 170 },
  });

  return (
    <div
      style={{
        position: "absolute",
        top: isVertical ? 148 : isLandscape ? 114 : 112,
        right: 48,
        opacity: enter,
        transform: `translateX(${interpolate(enter, [0, 1], [32, 0])}px)`,
        zIndex: 45,
        pointerEvents: "none",
        fontFamily: "system-ui, -apple-system, 'Segoe UI', Roboto, sans-serif",
      }}
    >
      <div
        style={{
          borderRadius: 20,
          padding: "14px 20px",
          background:
            "linear-gradient(150deg, rgba(14, 20, 34, 0.92) 0%, rgba(7, 10, 18, 0.9) 100%)",
          border: `1.5px solid ${brand.accentColor}66`,
          boxShadow: `0 16px 36px -12px rgba(0, 0, 0, 0.85), 0 0 24px -10px ${brand.accentColor}55`,
          display: "flex",
          flexDirection: "column",
          alignItems: "flex-end",
          gap: 4,
        }}
      >
        {product.discountBadge ? (
          <span
            style={{
              padding: "3px 10px",
              borderRadius: 999,
              backgroundColor: brand.secondaryAccent,
              color: "#FFFFFF",
              fontSize: 13,
              fontWeight: 800,
              letterSpacing: "0.06em",
            }}
          >
            {product.discountBadge}
          </span>
        ) : null}

        <div style={{ display: "flex", alignItems: "baseline", gap: 10 }}>
          {product.originalPriceArs ? (
            <span
              style={{
                fontSize: 18,
                fontWeight: 600,
                color: "rgba(148, 163, 184, 0.72)",
                textDecoration: "line-through",
              }}
            >
              {formatArs(product.originalPriceArs)}
            </span>
          ) : null}
          <span
            style={{
              fontSize: 32,
              fontWeight: 900,
              color: "#FFFFFF",
              letterSpacing: "-0.02em",
              lineHeight: 1.05,
            }}
          >
            {formatArs(product.priceArs)}
          </span>
        </div>

        {product.installments ? (
          <span
            style={{
              fontSize: 14,
              fontWeight: 700,
              color: brand.accentColor,
            }}
          >
            {product.installments}
          </span>
        ) : null}
      </div>
    </div>
  );
};

export interface DDRCtaEndCardProps {
  brand: BrandConfig;
  product: ProductInfo;
  headline?: string;
  subheadline?: string;
  badge?: string;
  ctaText?: string;
  ctaSubtext?: string;
}

export const DDRCtaEndCard: React.FC<DDRCtaEndCardProps> = ({
  brand,
  product,
  headline,
  subheadline,
  badge,
  ctaText = "COMPRAR EN DDR",
  ctaSubtext,
}) => {
  const frame = useCurrentFrame();
  const { fps, width, height } = useVideoConfig();
  const isVertical = height > width;
  const isLandscape = width > height;

  const cardEnter = spring({
    frame,
    fps,
    config: { damping: 16, stiffness: 150 },
  });

  const pulse = 1 + Math.sin(frame * 0.22) * 0.028;

  return (
    <div
      style={{
        width: "100%",
        height: "100%",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        padding: isVertical ? "160px 56px 340px 56px" : isLandscape ? "110px 140px 130px 140px" : "120px 64px 160px 64px",
        fontFamily: "system-ui, -apple-system, 'Segoe UI', Roboto, sans-serif",
      }}
    >
      <div
        style={{
          width: "100%",
          maxWidth: isLandscape ? 1120 : 900,
          opacity: cardEnter,
          transform: `scale(${interpolate(cardEnter, [0, 1], [0.92, 1])}) translateY(${interpolate(cardEnter, [0, 1], [32, 0])}px)`,
          borderRadius: 34,
          padding: isLandscape ? "48px 56px" : "46px 40px",
          background:
            "linear-gradient(155deg, rgba(16, 23, 39, 0.94) 0%, rgba(8, 12, 22, 0.96) 100%)",
          border: `1.5px solid ${brand.accentColor}55`,
          boxShadow: `0 30px 80px -20px rgba(0, 0, 0, 0.9), 0 0 60px -20px ${brand.accentColor}44`,
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          textAlign: "center",
          gap: isLandscape ? 22 : 26,
        }}
      >
        {/* Badge */}
        <div
          style={{
            padding: "8px 20px",
            borderRadius: 999,
            background: `${brand.accentColor}1E`,
            border: `1px solid ${brand.accentColor}88`,
            color: brand.accentColor,
            fontSize: 16,
            fontWeight: 800,
            letterSpacing: "0.12em",
            textTransform: "uppercase",
          }}
        >
          {badge ?? "DISPONIBLE EN DDR COMPUTACIÓN"}
        </div>

        {/* Product Name & Headline */}
        <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
          <div
            style={{
              fontSize: isLandscape ? 54 : 52,
              fontWeight: 900,
              lineHeight: 1.06,
              letterSpacing: "-0.025em",
              color: "#FFFFFF",
            }}
          >
            {headline ?? product.name}
          </div>
          <div
            style={{
              fontSize: isLandscape ? 24 : 25,
              fontWeight: 500,
              lineHeight: 1.35,
              color: "rgba(203, 213, 225, 0.88)",
              maxWidth: 760,
              margin: "0 auto",
            }}
          >
            {subheadline ?? brand.tagline}
          </div>
        </div>

        {/* Price Block */}
        <div
          style={{
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            gap: 6,
            padding: "18px 34px",
            borderRadius: 22,
            background: "rgba(255, 255, 255, 0.04)",
            border: "1px solid rgba(255, 255, 255, 0.1)",
          }}
        >
          <div style={{ display: "flex", alignItems: "center", gap: 14 }}>
            {product.originalPriceArs ? (
              <span
                style={{
                  fontSize: 26,
                  fontWeight: 600,
                  color: "rgba(148, 163, 184, 0.72)",
                  textDecoration: "line-through",
                }}
              >
                {formatArs(product.originalPriceArs)}
              </span>
            ) : null}
            <span
              style={{
                fontSize: 56,
                fontWeight: 900,
                color: "#FFFFFF",
                letterSpacing: "-0.03em",
                lineHeight: 1,
              }}
            >
              {formatArs(product.priceArs)}
            </span>
            {product.discountBadge ? (
              <span
                style={{
                  padding: "6px 14px",
                  borderRadius: 999,
                  backgroundColor: brand.secondaryAccent,
                  color: "#FFFFFF",
                  fontSize: 16,
                  fontWeight: 800,
                }}
              >
                {product.discountBadge}
              </span>
            ) : null}
          </div>
          {product.installments ? (
            <span
              style={{
                fontSize: 20,
                fontWeight: 700,
                color: brand.accentColor,
              }}
            >
              {product.installments}
            </span>
          ) : null}
        </div>

        {/* CTA Button */}
        <div
          style={{
            transform: `scale(${pulse})`,
            padding: "22px 52px",
            borderRadius: 999,
            background: `linear-gradient(90deg, ${brand.accentColor} 0%, #38BDF8 55%, ${brand.secondaryAccent} 100%)`,
            color: "#05070D",
            fontSize: 26,
            fontWeight: 900,
            letterSpacing: "0.06em",
            textTransform: "uppercase",
            boxShadow: `0 18px 44px -10px ${brand.accentColor}99`,
          }}
        >
          {ctaText}
        </div>

        {/* Footer Info */}
        <div
          style={{
            display: "flex",
            flexWrap: "wrap",
            justifyContent: "center",
            gap: 18,
            fontSize: 18,
            fontWeight: 600,
            color: "rgba(226, 232, 240, 0.85)",
          }}
        >
          <span>{product.url ?? brand.website}</span>
          <span style={{ color: brand.accentColor }}>•</span>
          <span>{ctaSubtext ?? product.whatsapp ?? brand.handle}</span>
        </div>
      </div>
    </div>
  );
};
