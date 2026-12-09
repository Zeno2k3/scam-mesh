import { ControlPage } from './ControlPage.tsx';
import { getBusHandle } from './hooks/useSignalBus.ts';
import { PhoneApp } from './phone/PhoneApp.tsx';

export function App() {
  const control = new URLSearchParams(location.search).get('view') === 'control';
  const { bus, device, error } = getBusHandle(control ? 'control' : 'phone');
  if (!bus || !device) return <div className="p-6 text-white">{error}</div>;
  return control ? <ControlPage bus={bus} /> : <PhoneApp bus={bus} device={device} />;
}
