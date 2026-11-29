import React from 'react';
import './GoogleSignInButton.css';
import { GoogleIcon } from '../../assets/svgs';

export const GoogleSignInButton = ({ onClick, disabled = false, children = 'Sign in with Google' }) => {
  return (
    <button type="button" className="google-signin-btn" onClick={onClick} disabled={disabled}>
      <span className="google-signin-icon">
        <GoogleIcon />
      </span>
      <span>{children}</span>
    </button>
  );
}
