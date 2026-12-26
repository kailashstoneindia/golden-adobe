import { Link } from 'react-router-dom';

import { ROUTES } from '@/constants/routes';

const MARKUP = /(\*\*.+?\*\*|\[.+?\]\([\w-]+\))/;

// Help text with **bold** button names and [label](job-slug) links.
export function HelpText({ text }: { text: string }) {
  return (
    <>
      {text.split(MARKUP).map((part, index) => {
        if (part.startsWith('**')) return <strong key={index}>{part.slice(2, -2)}</strong>;
        const link = part.match(/^\[(.+)\]\(([\w-]+)\)$/);
        if (link) {
          return (
            <Link key={index} to={`${ROUTES.help}/${link[2]}`}>
              {link[1]}
            </Link>
          );
        }
        return part;
      })}
    </>
  );
}
