"use client";

import { useRef, useState } from "react";
import { indiaMapProjection, indiaStatePaths } from "./india-map-data";
import styles from "./india-presence-map.module.css";

const officeLocations = [
  {
    city: "Bangalore",
    label: "Head office",
    stateCode: "IN-KA",
    longitude: 77.5946,
    latitude: 12.9716,
  },
  {
    city: "Kolkata",
    label: "Regional office",
    stateCode: "IN-WB",
    longitude: 88.3639,
    latitude: 22.5726,
  },
  {
    city: "Pune",
    label: "Regional office",
    stateCode: "IN-MH",
    longitude: 73.8567,
    latitude: 18.5204,
  },
  {
    city: "Lucknow",
    label: "Regional office",
    stateCode: "IN-UP",
    longitude: 80.9462,
    latitude: 26.8467,
  },
  {
    city: "Guwahati",
    label: "Regional office",
    stateCode: "IN-AS",
    longitude: 91.7362,
    latitude: 26.1445,
  },
  {
    city: "Patna",
    label: "Regional office",
    stateCode: "IN-BR",
    longitude: 85.1376,
    latitude: 25.5941,
  },
];

type StatePath = (typeof indiaStatePaths)[number];

function projectLocation(longitude: number, latitude: number) {
  return {
    x:
      indiaMapProjection.offsetX +
      (longitude - indiaMapProjection.minLongitude) *
        indiaMapProjection.longitudeFactor *
        indiaMapProjection.scale,
    y:
      indiaMapProjection.offsetY +
      (indiaMapProjection.maxLatitude - latitude) * indiaMapProjection.scale,
  };
}

export default function IndiaPresenceMap() {
  const mapRef = useRef<HTMLDivElement>(null);
  const [selectedCode, setSelectedCode] = useState("");
  const [hoveredCode, setHoveredCode] = useState<string | null>(null);
  const [tooltipPosition, setTooltipPosition] = useState({ x: 12, y: 12 });
  const activeCode = hoveredCode ?? selectedCode;
  const activeState = indiaStatePaths.find((state) => state.code === activeCode);
  const activeOffices = officeLocations.filter(
    (office) => office.stateCode === activeCode,
  );

  function showState(
    state: StatePath,
    event: { clientX: number; clientY: number },
  ) {
    setHoveredCode(state.code);
    updateTooltipPosition(event.clientX, event.clientY);
  }

  function selectState(
    state: StatePath,
    event: { clientX: number; clientY: number },
  ) {
    setSelectedCode(state.code);
    showState(state, event);
  }

  function updateTooltipPosition(clientX: number, clientY: number) {
    const bounds = mapRef.current?.getBoundingClientRect();
    if (!bounds) {
      return;
    }

    setTooltipPosition({
      x: Math.max(12, Math.min(clientX - bounds.left + 12, bounds.width - 232)),
      y: Math.max(12, Math.min(clientY - bounds.top - 56, bounds.height - 76)),
    });
  }

  return (
    <div className={styles.mapExperience}>
      <div className={styles.mapCanvas} ref={mapRef}>
        <svg
          aria-hidden="true"
          className={styles.map}
          viewBox={`0 0 ${indiaMapProjection.viewWidth} ${indiaMapProjection.viewHeight}`}
          onPointerLeave={() => setHoveredCode(null)}
        >
          {indiaStatePaths.map((state) => {
            const hasOffice = officeLocations.some(
              (office) => office.stateCode === state.code,
            );

            return (
              <path
                className={styles.stateShape}
                d={state.path}
                data-active={activeCode === state.code}
                data-office={hasOffice}
                data-state-code={state.code}
                key={state.code}
                onClick={
                  hasOffice
                    ? (event) => selectState(state, event)
                    : () => setSelectedCode("")
                }
                onPointerEnter={(event) => {
                  if (hasOffice) {
                    showState(state, event);
                  } else {
                    setHoveredCode(null);
                    setSelectedCode("");
                  }
                }}
              />
            );
          })}
          {officeLocations.map((office) => {
            const point = projectLocation(office.longitude, office.latitude);

            return (
              <g
                className={styles.officeMarker}
                key={office.city}
                transform={`translate(${point.x} ${point.y})`}
              >
                <circle className={styles.markerPulse} r="8" />
                <circle className={styles.markerDot} r="3.5" />
              </g>
            );
          })}
        </svg>
        {activeState && (
          <div
            className={styles.stateTooltip}
            role="status"
            aria-live="polite"
            style={{
              left: tooltipPosition.x,
              top: tooltipPosition.y,
            }}
          >
            <strong>{activeState.name}</strong>
            {activeOffices.map((office) => (
              <span key={office.city}>
                {office.label} · {office.city}
              </span>
            ))}
          </div>
        )}
      </div>

      <div className={styles.mapControls}>
        <p className={styles.mapHint}>
          Hover or tap a highlighted state to see its office.
        </p>
      </div>

      <div className={styles.officeLocations}>
        <span className={styles.officeLabel}>Office locations</span>
        <ul>
          {officeLocations.map((office) => (
            <li key={office.city}>
              {office.city}
              {office.label === "Head office" && (
                <span className={styles.headOfficeTag}>Head office</span>
              )}
            </li>
          ))}
        </ul>
      </div>
      <p className={styles.mapAttribution}>Map boundaries: Natural Earth.</p>
    </div>
  );
}
