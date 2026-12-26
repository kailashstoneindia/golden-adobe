import { useRef } from 'react';

import styles from '@/styles/help.module.css';
import sharedStyles from '@/styles/shared.module.css';

// Made-up data only: these files can be downloaded without signing in.
const IMAGES = import.meta.glob<string>('../../assets/help/*.jpg', {
  eager: true,
  query: '?url',
  import: 'default',
});

export const helpImageUrl = (name: string): string | undefined =>
  IMAGES[`../../assets/help/${name}.jpg`];

type HelpScreenshotProps = {
  name: string;
  alt: string;
  enlargeLabel: string;
  closeLabel: string;
};

export function HelpScreenshot({ name, alt, enlargeLabel, closeLabel }: HelpScreenshotProps) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const url = helpImageUrl(name);
  if (!url) return null;

  return (
    <>
      <button
        type="button"
        className={styles.shot}
        aria-label={`${enlargeLabel}: ${alt}`}
        onClick={() => dialogRef.current?.showModal()}
      >
        <img src={url} alt="" />
      </button>
      <dialog
        ref={dialogRef}
        className={styles.zoom}
        aria-label={alt}
        onClick={() => dialogRef.current?.close()}
      >
        <button
          type="button"
          className={`${sharedStyles.button} ${sharedStyles.buttonPrimary} ${styles.zoomClose}`}
        >
          {closeLabel}
        </button>
        <img src={url} alt={alt} />
      </dialog>
    </>
  );
}
