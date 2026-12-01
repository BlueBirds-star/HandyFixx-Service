const mapKey = process.env.NEXT_PUBLIC_GOOGLE_MAPS_EMBED_API_KEY;

const googleMapsUrl = "https://www.google.com/maps/search/?api=1&query=Benin%20City%2C%20Edo%20State%2C%20Nigeria";

export function LocationMap() {
  if (!mapKey) {
    return (
      <div className="location-map__fallback">
        <span className="location-map__pin" aria-hidden="true">⌖</span>
        <p>Explore HandyFix’s service area in Benin City.</p>
        <a href={googleMapsUrl} target="_blank" rel="noreferrer">Open Google Maps <span aria-hidden="true">↗</span></a>
      </div>
    );
  }

  const params = new URLSearchParams({ key: mapKey, q: "Benin City, Edo State, Nigeria" });
  return (
    <iframe
      className="location-map__iframe"
      src={`https://www.google.com/maps/embed/v1/place?${params.toString()}`}
      title="Google Map centered on Benin City, Edo State, Nigeria"
      loading="lazy"
      referrerPolicy="strict-origin-when-cross-origin"
      allowFullScreen
    />
  );
}
