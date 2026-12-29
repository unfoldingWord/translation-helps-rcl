import React from 'react'
import PropTypes from 'prop-types'
import {
  Button,
  Dialog,
  DialogActions,
  DialogContent,
  DialogContentText,
  DialogTitle,
  List,
  ListItem,
  ListItemButton,
  ListItemText,
} from '@mui/material'

/**
 * Lists validation problems. This package has no localization, so all the text must already be translated.
 */
export default function ValidationProblemsPopup({
  actionLabel,
  closeLabel,
  description,
  id = 'validation_problems',
  onAction,
  onClose,
  onProblemClick,
  open,
  problems = [],
  title,
}) {
  return (
    <Dialog
      id={id}
      open={open}
      onClose={onClose}
      aria-labelledby={`${id}_title`}
      aria-describedby={description ? `${id}_description` : undefined}
      fullWidth
      maxWidth='sm'
    >
      <DialogTitle id={`${id}_title`}>{title}</DialogTitle>
      <DialogContent dividers>
        {description && <DialogContentText id={`${id}_description`}>{description}</DialogContentText>}
        <List disablePadding>
          {problems.map((problem, index) => {
            const { current = false, message, reference } = problem
            const text = <ListItemText primary={message} secondary={reference} />
            return (
              <ListItem key={index} disablePadding>
                {onProblemClick ? (
                  <ListItemButton
                    selected={current}
                    onClick={() => onProblemClick(problem)}
                  >
                    {text}
                  </ListItemButton>
                ) : text}
              </ListItem>
            )
          })}
        </List>
      </DialogContent>
      <DialogActions>
        <Button id={`${id}_close`} onClick={onClose}>{closeLabel}</Button>
        {onAction && <Button id={`${id}_action`} onClick={onAction}>{actionLabel}</Button>}
      </DialogActions>
    </Dialog>
  )
}

ValidationProblemsPopup.propTypes = {
  /** text of the button for onAction */
  actionLabel: PropTypes.string,
  closeLabel: PropTypes.string.isRequired,
  /** shown above the problems (optional) */
  description: PropTypes.string,
  id: PropTypes.string,
  /** adds a second button, e.g. to continue in spite of the problems (optional) */
  onAction: PropTypes.func,
  onClose: PropTypes.func.isRequired,
  /** called with the problem that was clicked; without it the problems can't be clicked */
  onProblemClick: PropTypes.func,
  open: PropTypes.bool.isRequired,
  problems: PropTypes.arrayOf(PropTypes.shape({
    /** highlight the problem, e.g. because its item is the one shown */
    current: PropTypes.bool,
    message: PropTypes.string.isRequired,
    /** where the problem is, e.g. the verse or the number of the note */
    reference: PropTypes.string,
  })),
  title: PropTypes.string.isRequired,
}
