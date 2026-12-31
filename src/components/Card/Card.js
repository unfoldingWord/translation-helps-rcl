import React, { useState } from 'react'
import { styled } from '@mui/material/styles';
import PropTypes from 'prop-types'
import styledComponents from 'styled-components'
import { IconButton } from '@mui/material'
import CloseIcon from '@mui/icons-material/Close'
import {
  MoreVert as MoreVertIcon,
  DragIndicator as DragIndicatorIcon,
  ChevronLeft as ChevronLeftIcon,
  ChevronRight as ChevronRightIcon,
  Save as SaveIcon,
  SaveOutlined as SaveOutlinedIcon,
  Visibility as VisibilityIcon,
  VisibilityOff as VisibilityOffIcon,
  Minimize as MinimizeIcon,
} from '@mui/icons-material'

import Paper from '../Paper'
import SettingsCard from '../SettingsCard'
import Scrollable from '../Scrollable'
import { ValidationWarningButton } from '../ValidationWarning'
import { Extensible } from '@gwdevs/extensible-rcl'

const PREFIX = 'Card';

// text of the toolbar buttons when the `labels` prop doesn't give it
const DEFAULT_LABELS = {
  close: 'Close',
  markdown: 'Markdown',
  minimize: 'Minimize',
  preview: 'Preview',
  remove: 'Remove Resource Card',
  save: 'Save',
  saved: 'Saved',
}

const classes = {
  title: `${PREFIX}-title`,
  dragIcon: `${PREFIX}-dragIcon`,
  chevronIcon: `${PREFIX}-chevronIcon`,
  pointerIcon: `${PREFIX}-pointerIcon`,
  children: `${PREFIX}-children`,
  paddingRight: `${PREFIX}-paddingRight`
};

const StyledPaper = styled(Paper)(() => ({
  [`& .${classes.title}`]: {
    fontSize: '16px',
    fontWeight: 'bold',
    fontFamily: `Noto Sans`,
    maxWidth: '100%',
    color: '#424242',
    lineHeight: '14px',
    wordBreak: 'break-word',
  },

  [`& .${classes.dragIcon}`]: {
    color: '#ECECEC',
    margin: '0px',
    cursor: props => (props.dragging ? 'grabbing' : 'grab'),
  },

  [`& .${classes.chevronIcon}`]: {
    margin: '0px 12px',
    cursor: 'pointer',
  },

  [`& .${classes.pointerIcon}`]: {
    cursor: 'pointer',
  },

  [`& .${classes.children}`]: {
    height: '100%',
    overflow: 'auto',
    textAlign: 'start',
    padding: '0px 6px',
  },

  [`& .${classes.paddingRight}`]: {
    padding: '0px 15px 0px 0px',
  }
}));

const FlexDiv = styledComponents.div`
  display: flex;
  align-items: center;
`

const FlexSpacedDiv = styledComponents.div`
  display: flex;
  justify-content: space-between;
`

const NavigationFlexDiv = styledComponents.div`
  display: flex;
  align-items: center;
  justify-content: center;
  width: 100%;
`

const Navigation = ({
  items,
  classes,
  itemIndex,
  onPrevItem,
  onNextItem,
  baseId,
}) => (
  <FlexSpacedDiv>
    <ChevronLeftIcon
      className={classes.chevronIcon}
      id={`${baseId}_prev`}
      onClick={onPrevItem}
    />
    <FlexDiv id={`${baseId}_nav`}>{`${itemIndex + 1} of ${items.length
      }`}</FlexDiv>
    <ChevronRightIcon
      className={classes.chevronIcon}
      id={`${baseId}_next`}
      onClick={onNextItem}
    />
  </FlexSpacedDiv>
)

const Card = ({
  alert = false,
  alertTitle = '',
  cardResourceId,
  children,
  classes: { root, dragIndicator, header, children: childrenClassName } = {
    root: '',
    header: '',
    children: '',
    dragIndicator: '',
  },
  closeable = false,
  editable = false,
  disableFilters= false,
  disableNavigation = false,
  disableSettingsButton = false,
  dragging = false,
  dragRef,
  fontSize = 100,
  filters = [],
  getCustomComponent,
  headers = [],
  hideMarkdownToggle = false,
  id,
  itemIndex,
  labels: labels_,
  markdownView,
  onAlertClick,
  onClose,
  onMenuClose,
  onMinimize,
  onRemoveCard,
  onRenderSettings,
  onRenderToolbar,
  onSaveEdit = () => console.info('onSaveEdit() funct not passed'),
  items,
  saved = false,
  setContent,
  setFilters,
  setFontSize,
  setItemIndex,
  setMarkdownView,
  settingsTitle: settingsTitle_,
  showSaveChangesPrompt,
  title = '',
}) => {
  const [showMenu, setShowMenu] = useState(false)
  const labels = { ...DEFAULT_LABELS, ...labels_ }

  let settingsTitle = settingsTitle_
  if (!settingsTitle) {
    // if settingsTitle not given, generate from title
    if (typeof title === 'string') {
      // handle the easy case where title is a string
      settingsTitle = `${title} Settings`
    } else {
      // Fall back to basic prompt
      settingsTitle = 'Settings'
    }
  }

  const onMenuClick = () => {
    setShowMenu(!showMenu)
    onMenuClose && onMenuClose()
  }

  const onPrevItem = () => {
    // TODO: Comment code below
    let newIndex = itemIndex - 1
    if (newIndex < 0) newIndex = items.length - 1
    const curremtItem = items[itemIndex]
    const previousItem = items[newIndex]
    const sameSupportReference =
      curremtItem?.SupportReference == previousItem?.SupportReference

    showSaveChangesPrompt(cardResourceId, setContent, { sameSupportReference })
      .then(() => {
        if (newIndex < 0) {
          setItemIndex(items.length - 1)
        } else {
          setItemIndex(newIndex)
        }
      })
      .catch(() => {
        // User won't navigate to new item in order to save changes
      })
  }

  const onNextItem = () => {
    // TODO: Comment code below
    let newIndex = itemIndex + 1
    if (newIndex > items.length - 1) newIndex = 0
    const curremtItem = items[itemIndex]
    const nextItem = items[newIndex]
    const sameSupportReference =
      curremtItem?.SupportReference == nextItem?.SupportReference

    showSaveChangesPrompt(cardResourceId, setContent, { sameSupportReference })
      .then(() => {
        if (newIndex > items.length - 1) {
          setItemIndex(0)
        } else {
          setItemIndex(newIndex)
        }
      })
      .catch(() => {
        // User won't navigate to new item in order to save changes
      })
  }

  const closeButton = closeable && (
    <IconButton
      id='settings_card_close'
      size='small'
      title={labels.close}
      aria-label={labels.close}
      onClick={onClose}
    >
      <CloseIcon />
    </IconButton>
  )
  const cardMenuId = id ? `${id}_card_menu` : 'card_menu'

  // TODO: In future we might want to add scroll into view support for list view, but for now
  // we don't want list views scrolling to top each time the itemIndex changes
  const enableAutoScrollToTop = children?.props?.viewMode !== 'list'

  return (
    <StyledPaper id={id} ref={dragRef} className={root}>
      <FlexSpacedDiv className={header}>
        <FlexDiv>
          <DragIndicatorIcon
            id={`${id}_drag_indicator`}
            className={`${classes.dragIcon} ${dragIndicator}`}
          />
          <div id={`${id}_title`} className={classes.title}>
            {title}
          </div>
        </FlexDiv>
        {closeable && !onRenderToolbar ? closeButton : (
          <FlexDiv>
            <Extensible onRenderItems={onRenderToolbar}>
              {alert && (
                <ValidationWarningButton
                  id={`alert_button_${id}`}
                  key='alert-button'
                  title={alertTitle}
                  onClick={onAlertClick}
                  className={classes.margin}
                />
              )}
              {!!onMinimize ? (
                <IconButton
                  id={`minimize_button_${id}`}
                  title={labels.minimize}
                  key='minimize-button'
                  aria-label={labels.minimize}
                  onClick={() => onMinimize()}
                  className={classes.margin}
                >
                  <MinimizeIcon id='minimize_icon' htmlColor='#000' />
                </IconButton>
              ) : null}
              {!hideMarkdownToggle ? (
                <IconButton
                  id={`markdown_button_${id}`}
                  title={markdownView ? labels.preview : labels.markdown}
                  key='preview-button'
                  aria-label={markdownView ? labels.preview : labels.markdown}
                  onClick={() => setMarkdownView(!markdownView)}
                  className={classes.margin}
                >
                  {markdownView ? (
                    <VisibilityOffIcon id='visibility_icon' htmlColor='#000' />
                  ) : (
                    <VisibilityIcon id='visibility_icon' htmlColor='#000' />
                  )}
                </IconButton>
              ) : null}
              {editable ? (
                <IconButton
                  id={`save_button_${id}`}
                  disabled={saved}
                  className={classes.margin}
                  key='save-button'
                  onClick={() => onSaveEdit()}
                  title={saved ? labels.saved : labels.save}
                  aria-label={saved ? labels.saved : labels.save}
                  style={{ cursor: saved ? 'none' : 'pointer' }}
                >
                  {saved ? (
                    <SaveOutlinedIcon id='saved_icon' />
                  ) : (
                    <SaveIcon id='save_icon' htmlColor='#000' />
                  )}
                </IconButton>
              ) : null}
            </Extensible>
            {!closeable && showMenu && (
              <SettingsCard
                title={settingsTitle}
                open={showMenu}
                headers={headers}
                filters={filters}
                fontSize={fontSize}
                onClose={onMenuClick}
                setFilters={setFilters}
                setFontSize={setFontSize}
                markdownView={markdownView}
                onRemoveCard={onRemoveCard}
                removeLabel={labels.remove}
                disableFilters={disableFilters}
                onShowMarkdown={setMarkdownView}
                onRenderSettings={onRenderSettings}
                hideMarkdownToggle={hideMarkdownToggle}
                getCustomComponent={getCustomComponent}
              />
            )}
            {!closeable && !disableSettingsButton && (
              <MoreVertIcon
                id={cardMenuId}
                className={classes.pointerIcon}
                onClick={onMenuClick}
              />
            )}
            {closeButton}
          </FlexDiv>
        )}
      </FlexSpacedDiv>
      <FlexSpacedDiv className={header}>
        <NavigationFlexDiv>
          {!disableNavigation && items && items.length > 1 && (
            <Navigation
              baseId={id}
              items={items}
              classes={classes}
              itemIndex={itemIndex}
              onPrevItem={onPrevItem}
              onNextItem={onNextItem}
            />
          )}
        </NavigationFlexDiv>
      </FlexSpacedDiv>
      <Scrollable
        className={`${classes.children} ${childrenClassName}`}
        children={children}
        itemIndex={itemIndex}
        enableAutoScrollToTop={enableAutoScrollToTop}
      />
    </StyledPaper>
  );
}

Card.propTypes = {
  /** Array of items (articles, tsv files) */
  items: PropTypes.array,
  /** identifier to use for card */
  id: PropTypes.string,
  /** Array of TSV header labels */
  headers: PropTypes.array.isRequired,
  /** Current item index */
  itemIndex: PropTypes.number,
  /** Root ref, used as reference for drag action */
  dragRef: PropTypes.oneOfType([PropTypes.node, PropTypes.object]),
  /** Show the yellow warning triangle, for problems found in the content */
  alert: PropTypes.bool,
  /** Tooltip and accessible label of the warning triangle, already translated */
  alertTitle: PropTypes.string,
  /** Function fired when the warning triangle is clicked */
  onAlertClick: PropTypes.func,
  /** Translated text of the toolbar buttons and of the settings' remove button; English is used for any that are missing */
  labels: PropTypes.shape({
    close: PropTypes.string,
    markdown: PropTypes.string,
    minimize: PropTypes.string,
    preview: PropTypes.string,
    remove: PropTypes.string,
    save: PropTypes.string,
    saved: PropTypes.string,
  }),
  /** Show dragging icon when card is dragged */
  dragging: PropTypes.bool,
  /** Show close (x) icon instead of three dot menu icon */
  closeable: PropTypes.bool,
  /** Class names to modify the root, header and children */
  classes: PropTypes.object,
  /** The title of the card*/
  title: PropTypes.oneOfType([PropTypes.string, PropTypes.object]).isRequired,
  /** The title settings popup.  Optional, if not given, it will be created from title */
  settingsTitle: PropTypes.string,
  /** callback function to customize the body of the settings card */
  onRenderSettings: PropTypes.func,
  /** Function fired when the close (x) icon is clicked */
  onClose: PropTypes.func,
  /** Function called when menu is closed */
  onMenuClose: PropTypes.func,
  /** callback function to customize the the body of the card toolbar.
   * @return {element}
   */
  onRenderToolbar: PropTypes.func,
  /** Content/jsx render in the body of the card */
  children: PropTypes.node.isRequired,
  /** Array of TSV header filters (this is array of header items that are currently selected) */
  filters: PropTypes.array.isRequired,
  /** Updates the filters list */
  setFilters: PropTypes.func,
  /** Text font size */
  fontSize: PropTypes.number,
  /** Updates the font size */
  setFontSize: PropTypes.func,
  /** Event handler to Remove Card */
  onRemoveCard: PropTypes.func,
  /** Disables the filters checkboxes in the settings card. */
  disableFilters: PropTypes.bool,
  /** Disables the item navigation. */
  disableNavigation: PropTypes.bool,
  /** Disables the settings button */
  disableSettingsButton: PropTypes.bool,
  /** when true markdown toggle is hidden in settings (optional - default is visible) */
  hideMarkdownToggle: PropTypes.bool,
  /** current state for markdown toggle in settings */
  markdownView: PropTypes.bool,
  /** updates state for markdown toggle in settings */
  setMarkdownView: PropTypes.func,
  /** function to get a custom component to add to settings card (optional) */
  getCustomComponent: PropTypes.func,
  /** function to minimize the card (optional) */
  onMinimize: PropTypes.func,
}

export default Card
