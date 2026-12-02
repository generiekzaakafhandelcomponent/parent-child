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

package com.ritense.valtimoplugins.parentchild.plugin

import com.ritense.plugin.annotation.Plugin
import com.ritense.plugin.annotation.PluginAction
import com.ritense.plugin.annotation.PluginActionProperty
import com.ritense.processlink.domain.ActivityTypeWithEventName.SERVICE_TASK_START
import com.ritense.valtimoplugins.parentchild.service.NodeMapping
import com.ritense.valtimoplugins.parentchild.service.ParentChildService
import io.github.oshai.kotlinlogging.KotlinLogging
import org.operaton.bpm.engine.delegate.DelegateExecution

private val logger = KotlinLogging.logger {}

/**
 * Parent Child plugin demonstrating a simple action that interacts with an API endpoint.
 * Note that the key in the @Plugin annotation must be unique, and
 * should be equal to the pluginId in the plugin's frontend configuration.
 */
@Plugin(
    key = "parent-child-plugin",
    title = "Parent Child Plugin",
    description = "This is a parent-child plugin demonstrating an API call action.",
)
open class ParentChildPlugin(
    private val parentChildService: ParentChildService,
) {
    /**
     * Links the document the process is running for to a parent document, both ways: a PARENT
     * DocumentRelation is assigned to the current document, and the reciprocal CHILD DocumentRelation is
     * assigned to the parent document.
     */
    @PluginAction(
        key = "connect-parent",
        title = "connect parent",
        description =
            "Links the current document to a parent document by adding a PARENT relation to the " +
                "current document and a CHILD relation to the parent document.",
        activityTypes = [SERVICE_TASK_START],
    )
    open fun connectParentDocument(
        execution: DelegateExecution,
        @PluginActionProperty parentDocumentId: String,
    ) {
        parentChildService.connectParentDocument(
            childDocumentId = execution.processBusinessKey,
            parentDocumentId = parentDocumentId,
        )
    }

    /**
     * Copies the configured nodes of the document the process is running for (the parent) into all of its
     * CHILD documents.
     */
    @PluginAction(
        key = "sync-to-children",
        title = "sync to children",
        description = "Copies the configured nodes of the current document into all of its child documents.",
        activityTypes = [SERVICE_TASK_START],
    )
    open fun syncToChildren(
        execution: DelegateExecution,
        @PluginActionProperty mappings: List<NodeMapping>,
    ) {
        parentChildService.syncToChildren(
            parentDocumentId = execution.processBusinessKey,
            mappings = mappings,
        )
    }

    /**
     * Copies the configured nodes of the document the process is running for (the child) into the document
     * it has a PARENT relation to. Mappings with merge add array nodes to existing parent arrays without
     * duplicates instead of replacing them.
     */
    @PluginAction(
        key = "sync-to-parent",
        title = "sync to parent",
        description = "Copies the configured nodes of the current document into its parent document.",
        activityTypes = [SERVICE_TASK_START],
    )
    open fun syncToParent(
        execution: DelegateExecution,
        @PluginActionProperty mappings: List<NodeMapping>,
    ) {
        parentChildService.syncToParent(
            childDocumentId = execution.processBusinessKey,
            mappings = mappings,
        )
    }
}
