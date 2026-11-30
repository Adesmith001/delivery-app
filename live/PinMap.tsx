import MapView, { Marker } from "react-native-maps";
export type PinProps = { lat: number; lng: number; onChange?: (lat: number, lng: number) => void };
export function PinMap({ lat, lng, onChange }: PinProps) {
  return <MapView style={{ height: 220, width: "100%", borderRadius: 16 }}
    region={{ latitude: lat, longitude: lng, latitudeDelta: 0.015, longitudeDelta: 0.015 }}
    onPress={(event) => onChange?.(event.nativeEvent.coordinate.latitude, event.nativeEvent.coordinate.longitude)}>
    <Marker coordinate={{ latitude: lat, longitude: lng }} draggable={Boolean(onChange)}
      onDragEnd={(event) => onChange?.(event.nativeEvent.coordinate.latitude, event.nativeEvent.coordinate.longitude)} />
  </MapView>;
}
