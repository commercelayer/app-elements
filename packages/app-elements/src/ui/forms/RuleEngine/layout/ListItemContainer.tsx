import { get } from "lodash-es"
import type React from "react"
import { t } from "#providers/i18n"
import { Icon } from "#ui/atoms/Icon"
import { Dropdown } from "#ui/composite/Dropdown"
import { useRuleEngine } from "../RuleEngineContext"
import { OptionContainer } from "./OptionContainer"

export const ListItemContainer: React.FC<{
  pathPrefix: string
  children: React.ReactNode
  dropdownItems?: React.ReactNode
  options?: React.ReactNode
}> = ({ children, dropdownItems, options, pathPrefix }) => {
  const { state, setRenderOption } = useRuleEngine()
  const openPrefix = `${pathPrefix}.isOpen`

  const isOpen = get(state.renderOptions, openPrefix) ?? true

  return (
    <div className="bg-gray-50 rounded-md flex items-center">
      <div className="flex items-center justify-between gap-2 grow p-2">
        <div className="flex flex-col gap-2 grow">
          <div className="flex items-center justify-between gap-2">
            {children}

            {/* Actions */}
            <div className="border border-gray-400 rounded self-stretch flex">
              <button
                type="button"
                aria-label={t("common.rule_engine.options")}
                aria-expanded={Boolean(isOpen)}
                onClick={() => {
                  setRenderOption(`${openPrefix}`, !isOpen)
                }}
                className="w-11 flex self-stretch justify-center items-center"
              >
                <Icon name={isOpen ? "caretUp" : "caretDown"} size={16} />
              </button>
              {dropdownItems != null && (
                <Dropdown
                  className="flex self-stretch border-gray-200 border-l"
                  dropdownLabel={
                    <button
                      type="button"
                      aria-label={t("common.more_actions")}
                      className="w-11 flex self-stretch justify-center items-center"
                    >
                      <Icon name="dotsThreeVertical" size={16} weight="bold" />
                    </button>
                  }
                  dropdownItems={dropdownItems}
                />
              )}
            </div>
          </div>

          {isOpen && <OptionContainer>{options}</OptionContainer>}
        </div>
      </div>
    </div>
  )
}
