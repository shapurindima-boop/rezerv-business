import Reserv from '../components/Reserv';
import { releaseAddress } from '../lib/site';

export default function Page() {
  const releaseUrl = releaseAddress(process.env.NEXT_PUBLIC_REZERV_URL, process.env.VERCEL_PROJECT_PRODUCTION_URL);
  return <Reserv releaseUrl={releaseUrl} />;
}
