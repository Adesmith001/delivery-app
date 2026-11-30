export type PinProps = { lat: number; lng: number; onChange?: (lat: number, lng: number) => void };
export function PinMap({ lat, lng }: PinProps) {
  const bounds = [lng - 0.01, lat - 0.01, lng + 0.01, lat + 0.01].join(",");
  return <iframe title="Delivery location map" height="220" width="100%" style={{ border: 0, borderRadius: 16 }}
    src={`https://www.openstreetmap.org/export/embed.html?bbox=${bounds}&layer=mapnik&marker=${lat},${lng}`} />;
}
