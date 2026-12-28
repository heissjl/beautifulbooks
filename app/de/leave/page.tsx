import Page from '@/app/leave/page';

export { metadata } from '@/app/leave/page';

export default function German(props: Parameters<typeof Page>[0]) {
  return <Page {...props} locale="de" />;
}
