import { useScrollReveal } from '../hooks/useScrollReveal';

interface Props {
  children: React.ReactNode;
  className?: string;
  delay?: number;
  direction?: 'up' | 'left' | 'right' | 'none';
  threshold?: number;
}

export default function RevealOnScroll({
  children,
  className = '',
  delay = 0,
  direction = 'up',
  threshold,
}: Props) {
  const { ref, visible } = useScrollReveal<HTMLDivElement>(threshold);

  const hidden =
    direction === 'up' ? 'opacity-0 translate-y-10'
    : direction === 'left' ? 'opacity-0 -translate-x-10'
    : direction === 'right' ? 'opacity-0 translate-x-10'
    : 'opacity-0';

  return (
    <div
      ref={ref}
      style={{ transitionDelay: `${delay}ms` }}
      className={`transition-all duration-700 ease-out ${visible ? 'opacity-100 translate-y-0 translate-x-0' : hidden} ${className}`}
    >
      {children}
    </div>
  );
}
