import React from 'react';
import { useIconPresentation, Icons, Button } from '@ohif/ui-next';

export default function ToolButtonWrapper(props) {
  const { IconContainer, containerProps } = useIconPresentation();

  // Filter out non-DOM props to avoid React warnings about invalid DOM attributes
  const { evaluate, groupId, visible, isActive, ...filteredProps } = props;

  const Icon = <Icons.ByName name={props.icon} />;

  return (
    <div>
      {IconContainer ? (
        <IconContainer
          disabled={props.disabled}
          {...filteredProps}
          {...containerProps}
        >
          {Icon}
        </IconContainer>
      ) : (
        <Button
          variant="ghost"
          size="icon"
          disabled={props.disabled}
        >
          {Icon}
        </Button>
      )}
    </div>
  );
}

export { ToolButtonWrapper };
