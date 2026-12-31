import { Redirect } from 'expo-router';

/** Endereço desconhecido, como um link antigo, volta ao começo. */
export default function NaoEncontrado() {
  return <Redirect href="/" />;
}
