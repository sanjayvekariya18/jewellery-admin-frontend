import { Box, styled } from '@mui/material';
import useSettings from '../hooks/useSettings';

const BRAND_LOGO = '/assets/images/evaanta-logo.png';
const BRAND_NAME = 'Evaanta';

const BrandRoot = styled(Box)(() => ({
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'space-between',
  padding: '16px 18px 16px 18px',
}));

const LogoImage = styled('img')(({ mode }) => ({
  display: 'block',
  width: 'auto',
  maxWidth: mode === 'compact' ? '52px' : '168px',
  height: mode === 'compact' ? '40px' : '48px',
  objectFit: 'contain',
}));

const Brand = ({ children }) => {
  const { settings } = useSettings();
  const leftSidebar = settings.layout1Settings.leftSidebar;
  const { mode } = leftSidebar;

  return (
    <BrandRoot>
      <Box display="flex" alignItems="center" sx={{ minWidth: 0, flex: 1 }}>
        <LogoImage mode={mode} src={BRAND_LOGO} alt={BRAND_NAME} />
      </Box>

      <Box className="sidenavHoverShow" sx={{ display: mode === 'compact' ? 'none' : 'block' }}>
        {children || null}
      </Box>
    </BrandRoot>
  );
};

export default Brand;
