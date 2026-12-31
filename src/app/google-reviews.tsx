// Clinic-provided fallback when the Google connection is unavailable.
export const reviewsUrl = "https://www.google.com/maps/place/New+City+Acupuncture+%26+Wellness+Center/@41.14296,-73.990486,17z/data=!4m8!3m7!1s0x89c2c2fbb6f55915:0xf150bfcfd731f4da!8m2!3d41.1429601!4d-73.9904864!9m1!1b1!16s%2Fg%2F11f322lk0v"

export function GoogleReviews() {
  return (
    <a className="google-reviews" href={reviewsUrl} target="_blank" rel="noopener noreferrer">
      <span className="google-score"><strong>5.0</strong><span aria-hidden="true">★★★★★</span></span>
      <span>82 Google reviews</span>
      <span className="google-open">Read on Google <span aria-hidden="true">↗</span></span>
    </a>
  )
}
