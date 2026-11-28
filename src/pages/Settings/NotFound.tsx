import { Compass } from 'lucide-react';
import { Link } from 'react-router-dom';
import { EmptyState } from '../../components/common/EmptyState';
import { PageHeader } from '../../components/layout/PageHeader';

export default function NotFound() {
  return (
    <>
      <PageHeader title="Page not found" />
      <EmptyState icon={Compass} title="This page does not exist" text="The link may be outdated." action={<Link to="/" className="btn-primary">Go to Home</Link>} />
    </>
  );
}
