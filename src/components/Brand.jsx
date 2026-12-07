import { useEffect, useState } from 'react';
import { Box, styled } from '@mui/material';
import useSettings from '../hooks/useSettings';
import { API, HELPER } from '../services';
import { apiConfig } from '../config';

const FALLBACK_LOGO = '/assets/images/evaanta-logo.png';
const FALLBACK_NAME = 'Evaanta';

const BrandRoot = styled(Box)(() => ({
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'space-between',
  padding: '16px 18px 16px 18px',
}));

const LogoImage = styled('img')(({ mode }) => ({
  display: 'block',
  width: 'auto',
  maxWidth: mode === 'compact' ? '42px' : '150px',
  height: mode === 'compact' ? '36px' : '44px',
  objectFit: 'contain',
}));

const Brand = ({ children }) => {
  const { settings } = useSettings();
  const leftSidebar = settings.layout1Settings.leftSidebar;
  const { mode } = leftSidebar;
  const [brandLogo, setBrandLogo] = useState(FALLBACK_LOGO);
  const [brandName, setBrandName] = useState(FALLBACK_NAME);

  useEffect(() => {
    API.get(apiConfig.appSettings)
      .then((res) => {
        const general = res?.general || res?.data?.general || {};
        if (general?.logo) {
          setBrandLogo(HELPER.getImageUrl(general.logo));
        }
        if (general?.company_name) {
          setBrandName(String(general.company_name).trim() || FALLBACK_NAME);
        }
      })
      .catch(() => {
        // Keep local Evaanta fallback when settings are unavailable.
      });
  }, []);

  return (
    <BrandRoot>
      <Box display="flex" alignItems="center" sx={{ minWidth: 0, flex: 1 }}>
        <LogoImage
          mode={mode}
          src={brandLogo}
          alt={brandName}
          onError={(event) => {
            event.currentTarget.onerror = null;
            event.currentTarget.src = FALLBACK_LOGO;
          }}
        />
      </Box>

      <Box className="sidenavHoverShow" sx={{ display: mode === 'compact' ? 'none' : 'block' }}>
        {children || null}
      </Box>
    </BrandRoot>
  );
};

export default Brand;
