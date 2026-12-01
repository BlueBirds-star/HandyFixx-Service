const beninCityMapEmbed = "https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d126896.0635990506!2d5.524861510677416!3d6.3289392613919695!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x1040d36279cfacf1%3A0x84aa10c05758dfa0!2sBenin%20City%2C%20Edo!5e0!3m2!1sen!2sng!4v1796087735754!5m2!1sen!2sng";

export function LocationMap() {
  return (
    <iframe
      className="location-map__iframe"
      src={beninCityMapEmbed}
      width="600"
      height="450"
      title="Google Map centered on Benin City, Edo State, Nigeria"
      loading="lazy"
      referrerPolicy="strict-origin-when-cross-origin"
      allowFullScreen
    />
  );
}
