import React from 'react';
import Header from '../components/Header';
import Link from '../components/Link';
import Image from '../components/Image';

export default function SignIn(){return <><Header active="home"/><main id="main"><section className="auth"><div className="auth-form"><div className="eyebrow">A little more you</div><h1>Welcome<br/>Back.</h1><p>Your outfits, ideas, and inspiration in one place.</p><div className="demo-notice">Interactive account preview. No account is created and no password is stored.</div><form><label className="field">Email<input type="email" placeholder="you@example.com"/></label><label className="field">Password<input type="password" placeholder="Password"/></label><button className="btn full" type="button">Sign in</button></form><div className="auth-switch">New here? <Link href="#signup">Create an account</Link></div></div><div className="auth-photo"><Image src="/fitcheck/editorial-woman.png" alt="Warm tailored styling" variant="cover"/></div></section></main></>}
