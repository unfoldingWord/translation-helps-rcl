import React from 'react'
import PropTypes from 'prop-types'
import { IconButton, Tooltip } from '@mui/material'
import WarningIcon from '@mui/icons-material/Warning'

export const WARNING_COLOR = '#FBC02D'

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
    <Tooltip title={<span style={{ whiteSpace: 'pre-line' }}>{title}</span>}>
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
