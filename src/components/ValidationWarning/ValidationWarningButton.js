import React from 'react'
import PropTypes from 'prop-types'
import { IconButton, Tooltip } from '@mui/material'
import WarningIcon from '@mui/icons-material/Warning'

export const WARNING_COLOR = '#FBC02D'

// same look as the lexicon tooltip in gatewayEdit's quote selector (WordLexiconTooltip)
export const TOOLTIP_STYLE = {
  // TRICKY - Material-UI v4 and MUI v5 tooltips share the global class MuiTooltip-tooltip. The doubled class
  // makes these styles win over the v4 ones whatever the order of their style sheets.
  '&&': {
    bgcolor: 'background.paper',
    color: 'text.primary',
    border: '1px solid',
    borderColor: 'divider',
    boxShadow: 3,
    maxWidth: 420,
    fontSize: '0.9rem',
    fontWeight: 'normal',
    p: 1.5,
    whiteSpace: 'pre-line', // the title can have several lines
  },
}

/**
 * Yellow warning triangle shown when content has validation problems: in the toolbar of a Card (see its
 * `alert` prop), and next to a single item such as a row of a list. This package has no localization, so
 * `title` must already be translated.
 */
export default function ValidationWarningButton({
  className,
  id,
  onClick,
  size = 'medium',
  title = '',
}) {
  return (
    <Tooltip
      // an element, so MUI doesn't also add the text as the button's native tooltip
      title={<span>{title}</span>}
      placement='top'
      componentsProps={{ tooltip: { sx: TOOLTIP_STYLE } }}
    >
      <IconButton
        id={id}
        className={className}
        size={size}
        aria-label={title}
        onClick={onClick}
      >
        <WarningIcon htmlColor={WARNING_COLOR} />
      </IconButton>
    </Tooltip>
  )
}

ValidationWarningButton.propTypes = {
  className: PropTypes.string,
  id: PropTypes.string,
  /** called with the click event */
  onClick: PropTypes.func,
  size: PropTypes.oneOf(['small', 'medium', 'large']),
  /** tooltip and accessible label, already translated; can have several lines separated by \n */
  title: PropTypes.string.isRequired,
}
