import { Box } from '@mui/material';
import semver from 'semver';
import {
  getReleases,
  organizeReleases,
  GitHubRelease,
} from '@chtc/web-components';
import ReleaseSection from './ReleaseSection';
import ReleaseNav from './ReleaseNav';
import { Section, SectionHeading } from '@/components/ui/Section';
import { listingMetadata } from '@/utils/metadata';

export const metadata = listingMetadata(
  'Releases',
  'Every Pelican release, with release notes and download links, grouped by feature series.',
  '/releases'
);

const idFor = (name: string) => `release-${name}`;
const labelFor = (name: string) => name[0].toUpperCase() + name.slice(1);

/**
 * Sort releases newest-first by semver tag. GitHub returns releases by
 * publish date, so a late patch to an old series (e.g. v7.27.x) would
 * otherwise place that series above a newer one (e.g. v26.0).
 * organizeReleases keeps first-seen order, so sorting here orders both
 * the series and the patches within each series.
 */
const sortBySemver = (releases: GitHubRelease[]) =>
  [...releases].sort((a, b) => {
    const va = semver.valid(a.tag_name);
    const vb = semver.valid(b.tag_name);
    if (va && vb) return semver.rcompare(va, vb);
    if (va) return -1;
    if (vb) return 1;
    return 0;
  });

const Page = async () => {
  const organizedReleases = organizeReleases(
    sortBySemver(await getReleases('PelicanPlatform', 'pelican'))
  );
  const versions = Object.keys(organizedReleases);
  const navItems = versions.map((name) => ({
    id: idFor(name),
    label: labelFor(name),
  }));

  return (
    <Section tone='light' maxWidth='lg' borderTop={false}>
      {/* 3-column grid: the side nav sits in the left gutter and the content
          stays centered at a fixed readable width (the empty right column
          balances it), so the nav never narrows the content. */}
      <Box
        sx={{
          display: 'grid',
          gridTemplateColumns: {
            xs: '1fr',
            lg: 'minmax(150px, 1fr) minmax(0, 800px) minmax(150px, 1fr)',
          },
          columnGap: { lg: 4 },
        }}
      >
        <Box sx={{ display: { xs: 'none', lg: 'block' } }}>
          <ReleaseNav items={navItems} />
        </Box>

        <Box sx={{ minWidth: 0 }}>
          <SectionHeading
            eyebrow='Changelog'
            title='Pelican Releases'
            subtitle='Every Pelican release, with notes grouped by version.'
            align='left'
          />
          {versions.map((mainReleaseName) => (
            <ReleaseSection
              key={mainReleaseName}
              id={idFor(mainReleaseName)}
              mainReleaseName={mainReleaseName}
              organizedReleases={organizedReleases}
            />
          ))}
        </Box>
      </Box>
    </Section>
  );
};

export default Page;
