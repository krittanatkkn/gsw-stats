import { fileURLToPath } from 'node:url';
import { download } from './download.ts';
import { refresh } from './pipeline.ts';

try {
  const changed = await refresh({
    dataDir: fileURLToPath(new URL('../../public/data', import.meta.url)),
    now: new Date(),
    download,
    log: console.log,
  });
  console.log(changed ? 'Data files updated.' : 'No changes.');
} catch (error) {
  console.error(`DATA REFRESH FAILED. The last good files were kept.\n${error instanceof Error ? error.message : String(error)}`);
  process.exitCode = 1;
}
