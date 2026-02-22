import CompanyDetailPage from '@/components/CompanyDetailPage';

interface Props {
  params: Promise<{
    id: string;
  }>;
}

export default async function Page({ params }: Props) {
  const { id } = await params;
  return <CompanyDetailPage id={id} />;
}
