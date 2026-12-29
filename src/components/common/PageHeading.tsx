import React, { type ReactNode } from 'react';

type PageHeadingProps = {
  title: ReactNode;
  status?: ReactNode;
  description?: ReactNode;
  actions?: ReactNode;
};

export function PageHeading({ title, status, description, actions }: PageHeadingProps) {
  return (
    <header className="ui-page-heading">
      <div className="min-w-0">
        <div className="ui-heading-title">
          <h1>{title}</h1>
          {status}
        </div>
        {description && <div className="ui-heading-description">{description}</div>}
      </div>
      {actions && <div className="ui-heading-actions">{actions}</div>}
    </header>
  );
}
