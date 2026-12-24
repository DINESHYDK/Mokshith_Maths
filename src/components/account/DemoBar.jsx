import { useLayoutEffect } from 'react';

/** Tells testers which account they use. The screens move down a little to make room (`is-demo` in Account.css). */
export function DemoBar({ name }) {
  useLayoutEffect(() => {
    document.documentElement.classList.add('is-demo');
    return () => document.documentElement.classList.remove('is-demo');
  }, []);
  return <p className="demo-bar">Demo mode: {name}</p>;
}
