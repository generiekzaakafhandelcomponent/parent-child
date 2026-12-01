/*
 * Copyright 2026 Ritense BV, the Netherlands.
 *
 * Licensed under EUPL, Version 1.2 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 * https://joinup.ec.europa.eu/collection/eupl/eupl-text-eupl-12
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" basis,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */

/*
 * Public API Surface of parent-child-plugin
 */

export * from "./lib/plugins/parent-child-plugin/models";
export * from "./lib/plugins/parent-child-plugin/parent-child-plugin-module";
export * from "./lib/plugins/parent-child-plugin/parent-child-plugin.specification";
export * from "./lib/plugins/parent-child-plugin/components/parent-child-plugin-configuration/parent-child-plugin-configuration.component";
export * from "./lib/plugins/parent-child-plugin/components/parent-child-action-configuration/parent-child-action-configuration.component";
export * from "./lib/plugins/parent-child-plugin/components/sync-to-children-configuration/sync-to-children-configuration.component";
export * from "./lib/plugins/parent-child-plugin/components/sync-to-parent-configuration/sync-to-parent-configuration.component";
export * from "./lib/plugins/parent-child-plugin/components/parent-children-list/parent-children-list.component";

export const PARENT_CHILDREN_LIST_WIDGET_KEY = 'parent-children-list' as const;
