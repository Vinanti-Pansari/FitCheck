import React from 'react';
import Link from '../../components/Link';

export const Footer = () => (
    <footer className="footer">
        <span>FitCheck · Your style. Your confidence.</span>
        <div>
            <Link href="/about">About Us</Link> &nbsp; / &nbsp;
            <Link href="/contact">Contact</Link>
        </div>
    </footer>
);
