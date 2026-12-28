import type { Meta, StoryFn } from "@storybook/react-vite"
import { useState } from "react"
import { formatResourceName } from "#helpers/resources"
import { Card } from "#ui/atoms/Card"
import { Icon } from "#ui/atoms/Icon"
import { Spacer } from "#ui/atoms/Spacer"
import { Text } from "#ui/atoms/Text"
import { List } from "#ui/composite/List"
import { ListItem } from "#ui/composite/ListItem"
import { PageLayout } from "#ui/composite/PageLayout"
import { SearchBar } from "#ui/composite/SearchBar"

/**
 * The first step of a new import or export: pick the resource type from a
 * searchable list. `PageLayout` opens as an `overlay` over the list page, with
 * a back button to it.
 *
 * A short, fixed list of choices that each lead somewhere is what `List` and
 * `ListItem` are for. Lists of API resources are tables instead: see
 * `useResourceTable`, and the List Imports and List Orders examples.
 */
const setup: Meta = {
  title: "Examples/Select Resource Type",
  parameters: {
    layout: "fullscreen",
  },
}
export default setup

const resources = [
  "addresses",
  "customers",
  "orders",
  "prices",
  "sku_lists",
  "skus",
  "stock_items",
  "tags",
] as const

export const Default: StoryFn = () => {
  const [search, setSearch] = useState("")
  const list = resources.filter((resource) =>
    resource.replace("_", " ").includes(search.toLowerCase()),
  )

  return (
    <PageLayout
      title="Select type"
      navigationButton={{
        label: "Imports",
        icon: "arrowLeft",
        onClick: () => {},
      }}
      overlay
      gap="only-top"
    >
      <Spacer top="6" bottom="14">
        <SearchBar
          placeholder="Search…"
          onSearch={setSearch}
          onClear={() => {
            setSearch("")
          }}
        />
      </Spacer>
      <Spacer bottom="14">
        {list.length === 0 ? (
          <Card overflow="visible" gap="6">
            <Text>No resources found.</Text>
          </Card>
        ) : (
          <Card gap="none">
            <List>
              {list.map((resource) => (
                <ListItem key={resource} href="#">
                  <Text weight="semibold">
                    {formatResourceName({
                      resource,
                      count: "plural",
                      format: "title",
                    })}
                  </Text>
                  <Icon name="caretRight" />
                </ListItem>
              ))}
            </List>
          </Card>
        )}
      </Spacer>
    </PageLayout>
  )
}
