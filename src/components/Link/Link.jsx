import React from 'react';
import './Link.css';

const Link = ({
  children,
  href = '#',
  variant = 'default',
  active = false,
  className = '',
  external = false,
  ...props
}) => {
  const classes = [
    'fitcheck-link',
    `fitcheck-link-${variant}`,
    active ? 'active' : '',
    className,
  ]
    .filter(Boolean)
    .join(' ');

  return (
    <a
      href={href}
      className={classes}
      target={external ? '_blank' : undefined}
      rel={external ? 'noopener noreferrer' : undefined}
      aria-current={active ? 'page' : undefined}
      {...props}
    >
      {children}
    </a>
  );
};

export default Link;