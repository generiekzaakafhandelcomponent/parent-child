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

import {Component, inject, Input} from "@angular/core";
import {CommonModule} from "@angular/common";
import {ActivatedRoute, Router, RouterLink} from "@angular/router";
import {DocumentService} from "@valtimo/document";
import {CustomWidget} from "@valtimo/layout";
import {PaginationModel, PaginationModule} from "carbon-components-angular";
import {BehaviorSubject, combineLatest, forkJoin, map, Observable, of, shareReplay, switchMap, tap} from "rxjs";

interface DocumentRelation {
  id: string;
  relationType: string;
}

interface ChildCaseRow {
  link: string[];
  values: string[];
}

/**
 * Custom case widget listing the CHILD documents of the case being viewed, one row per child.
   * Configure it in a case widget tab as type "custom" with componentKey "parent-children-list"; every
 * componentValue maps a column title to a "doc:" expression on the child document, e.g. {"1. Name": "doc:/name"};
 * the optional number prefix sets the column order and is not shown.
 */
@Component({
  standalone: true,
  selector: "valtimo-parent-children-list",
  templateUrl: "./parent-children-list.component.html",
  imports: [CommonModule, RouterLink, PaginationModule],
})
export class ParentChildrenListComponent {
  // The widget editor stores each key/value pair directly in componentValue; read them from the whole config.
  @Input() widgetConfiguration?: CustomWidget;

  // Valtimo stores componentValue as Postgres JSONB, which reorders keys; an optional "1. " key prefix sets the order.
  private get columns(): {title: string; expression: string}[] {
    const componentValue = (this.widgetConfiguration?.properties?.componentValue ?? {}) as Record<string, string>;
    return Object.entries(componentValue)
      .map(([key, expression]) => {
        const match = key.match(/^(\d+)\.\s*(.*)$/);
        return {order: match ? Number(match[1]) : Number.MAX_SAFE_INTEGER, title: match ? match[2] : key, expression};
      })
      .sort((a, b) => a.order - b.order);
  }

  public get titles(): string[] {
    return this.columns.map(column => column.title);
  }

  private readonly documentService = inject(DocumentService);

  public readonly paginationModel = new PaginationModel(); // starts at page 1 with 10 rows per page
  private readonly page$ = new BehaviorSubject<void>(undefined);

  // Custom widgets do not get the document ID as input, so it is read from the case route.
  private readonly childIds$: Observable<string[]> = inject(ActivatedRoute).paramMap.pipe(
    map(params => params.get("documentId")),
    switchMap(documentId => (documentId ? this.documentService.getDocument(documentId) : of(null))),
    // The Valtimo model types relations as string[], the API returns {id, relationType} objects.
    map(parent =>
      ((parent?.relations ?? []) as unknown as DocumentRelation[])
        .filter(relation => relation.relationType === "CHILD")
        .map(relation => relation.id)
    ),
    tap(childIds => (this.paginationModel.totalDataLength = childIds.length)),
    shareReplay(1)
  );

  public readonly rows$: Observable<ChildCaseRow[]> = combineLatest([this.childIds$, this.page$]).pipe(
    switchMap(([childIds]) => {
      const {currentPage, pageLength = 10} = this.paginationModel;
      const pageIds = childIds.slice((currentPage - 1) * pageLength, currentPage * pageLength);
      // shortcut: one request per child on the current page; add a backend endpoint if pages get large.
      return pageIds.length ? forkJoin(pageIds.map(id => this.documentService.getDocument(id))) : of([]);
    }),
    map(children =>
      children.map(child => ({
        link: ["/cases", child.definitionId?.blueprintId?.blueprintKey ?? "", "document", child.id],
        values: this.columns.map(column => this.display(child.content, column.expression)),
      }))
    )
  );

  private readonly router = inject(Router);

  // Carbon emits selectPage for page changes and (with page 1) after a page size change.
  public selectPage(page: number): void {
    this.paginationModel.currentPage = page;
    this.page$.next();
  }

  public open(row: ChildCaseRow): void {
    window.open(this.router.serializeUrl(this.router.createUrlTree(row.link)), "_blank", "noopener");
  }

  private display(content: object, expression: string): string {
    if (!expression?.startsWith("doc:")) return "";
    const path = expression.substring("doc:".length);
    // Like Valtimo's doc: resolver, accept a JSON pointer (doc:/a/b) or a dotted path (doc:a.b).
    const pointer = path.startsWith("/") ? path : "/" + path.replace(/\./g, "/");
    const value = pointer
      .split("/")
      .slice(1)
      .map(part => part.replace(/~1/g, "/").replace(/~0/g, "~"))
      .reduce<any>((node, key) => node?.[key], content);
    if (value === null || value === undefined) return "";
    return Array.isArray(value) ? value.join(", ") : typeof value === "object" ? JSON.stringify(value) : String(value);
  }
}
