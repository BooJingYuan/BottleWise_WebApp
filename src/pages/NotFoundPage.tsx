import { ArrowRight, Compass } from 'lucide-react';
import { Link } from 'react-router-dom';
import { EmptyState } from '../components/EmptyState';
import { usePageTitle } from '../hooks/usePageTitle';

export function NotFoundPage() {
  usePageTitle('Page not found');

  return (
    <div className="page">
      <div className="container container--narrow">
        <EmptyState
          icon={<Compass size={28} />}
          title="That page is not part of BottleWise"
          description="The address may be mistyped or the page may not exist yet in this initial Web App foundation."
          action={
            <Link className="btn btn-primary" to="/">
              Back to Home
              <ArrowRight size={17} aria-hidden="true" />
            </Link>
          }
        />
      </div>
    </div>
  );
}
