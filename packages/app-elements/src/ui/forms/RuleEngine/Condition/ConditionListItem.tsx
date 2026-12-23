import { isEmpty } from "lodash-es"
import type React from "react"
import { Icon } from "#ui/atoms/Icon"
import { Text } from "#ui/atoms/Text"
import { Dropdown, DropdownItem } from "#ui/composite/Dropdown"
import { InputResourcePath } from "../InputResourcePath"
import { ListItemContainer } from "../layout/ListItemContainer"
import { ConditionOptions } from "../Options"
import { useAvailableOptions } from "../optionsConfig"
import { useRuleEngine } from "../RuleEngineContext"
import type { SchemaConditionItem } from "../utils"
import { ConditionMatcher } from "./ConditionMatcher"
import { ConditionValue } from "./ConditionValue"

export function ConditionListItem({
  item,
  nestingLevel,
  pathPrefix,
  onDelete,
}: {
  item: SchemaConditionItem | null
  nestingLevel: number
  pathPrefix: string
  onDelete?: () => void
}): React.JSX.Element {
  const { setPath, setRenderOption, optionsConfig } = useRuleEngine()

  const { available: availableOptions } = useAvailableOptions(
    item,
    optionsConfig.conditions,
  )

  const dropdownItems: React.ReactNode[] = []

  if (nestingLevel < 2) {
    dropdownItems.push(
      <DropdownItem
        key="nest"
        label="Nest conditions"
        icon="treeView"
        onClick={() => {
          setPath(
            `${pathPrefix}.nested.conditions.${(item?.nested?.conditions ?? []).length}`,
            undefined,
          )
        }}
      />,
    )
  }

  if (onDelete != null) {
    dropdownItems.push(
      <DropdownItem
        key="delete"
        label="Delete"
        icon="trash"
        variant="danger"
        onClick={() => {
          setPath(`${pathPrefix}`, null)
          setRenderOption(`${pathPrefix}`, null)
          onDelete()
        }}
      />,
    )
  }

  return (
    <div>
      <ListItemContainer
        pathPrefix={pathPrefix}
        dropdownItems={dropdownItems}
        options={
          !isEmpty(item?.field) &&
          !isEmpty(item?.matcher) && (
            <>
              <ConditionValue item={item} pathPrefix={pathPrefix} />
              <ConditionOptions item={item} pathPrefix={pathPrefix} />

              {availableOptions.length > 0 && (
                <Dropdown
                  className="inline-flex mt-6"
                  menuPosition="bottom-left"
                  dropdownItems={availableOptions.map((option) => (
                    <DropdownItem
                      onClick={() => {
                        // Set default values based on option type
                        switch (option.name) {
                          case "scope":
                            setPath(`${pathPrefix}.scope`, "any")
                            break
                          case "aggregations":
                            setPath(`${pathPrefix}.aggregations`, [{}])
                            break
                          case "group":
                            setPath(`${pathPrefix}.group`, null, true)
                            break
                        }
                      }}
                      label={option.label}
                      key={`option-${option.name}`}
                    />
                  ))}
                  dropdownLabel={
                    <button type="button">
                      <Text className="flex gap-2 items-center">
                        <Text weight="bold" size="small">
                          Add option
                        </Text>{" "}
                        <Icon name="caretDown" />
                      </Text>
                    </button>
                  }
                />
              )}
            </>
          )
        }
      >
        {/* Condition target */}
        <div className="flex-1">
          <InputResourcePath value={item?.field} name={`${pathPrefix}.field`} />
        </div>

        {/* Condition matcher */}
        <div>
          <ConditionMatcher item={item} pathPrefix={pathPrefix} />
        </div>
      </ListItemContainer>
    </div>
  )
}
