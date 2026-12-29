import React from 'react'
import PropTypes from 'prop-types'
import {
  Button,
  Dialog,
  DialogActions,
  DialogContent,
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
  closeLabel,
  id = 'validation_problems',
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
      fullWidth
      maxWidth='sm'
    >
      <DialogTitle id={`${id}_title`}>{title}</DialogTitle>
      <DialogContent dividers>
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
      </DialogActions>
    </Dialog>
  )
}

ValidationProblemsPopup.propTypes = {
  closeLabel: PropTypes.string.isRequired,
  id: PropTypes.string,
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
