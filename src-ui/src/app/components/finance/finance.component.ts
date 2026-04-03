import { DecimalPipe, DatePipe, CurrencyPipe, NgClass } from '@angular/common'
import { HttpClient } from '@angular/common/http'
import { Component, inject, OnDestroy, OnInit } from '@angular/core'
import { RouterModule } from '@angular/router'
import { NgbPopoverModule } from '@ng-bootstrap/ng-bootstrap'
import { Subject, takeUntil } from 'rxjs'
import { LoadingComponentWithPermissions } from '../loading-component/loading.component'
import { PageHeaderComponent } from '../common/page-header/page-header.component'
import { environment } from 'src/environments/environment'

export interface FinanceCurrencyTotal {
  currency: string
  total: string
  count: number
}

export interface FinanceMonthEntry {
  month: string
  currency: string
  total: string
  count: number
}

export interface FinanceCorrespondentEntry {
  correspondent_id: number | null
  correspondent_name: string | null
  currency: string
  total: string
  count: number
}

export interface FinanceFieldEntry {
  field_id: number
  field_name: string
  currency: string
  total: string
  count: number
}

export interface FinanceRecentDocument {
  id: number
  title: string
  created: string
  correspondent_id: number | null
  correspondent_name: string | null
}

export interface FinanceData {
  total_by_currency: FinanceCurrencyTotal[]
  by_month: FinanceMonthEntry[]
  by_correspondent: FinanceCorrespondentEntry[]
  by_field: FinanceFieldEntry[]
  recent_documents: FinanceRecentDocument[]
}

@Component({
  selector: 'pngx-finance',
  templateUrl: './finance.component.html',
  styleUrls: ['./finance.component.scss'],
  imports: [
    PageHeaderComponent,
    RouterModule,
    NgbPopoverModule,
    DecimalPipe,
    DatePipe,
    CurrencyPipe,
    NgClass,
  ],
})
export class FinanceComponent
  extends LoadingComponentWithPermissions
  implements OnInit, OnDestroy
{
  private http = inject(HttpClient)

  financeData: FinanceData | null = null

  ngOnInit(): void {
    this.reload()
  }

  reload() {
    this.loading = true
    this.http
      .get<FinanceData>(`${environment.apiBaseUrl}finance/`)
      .pipe(takeUntil(this.unsubscribeNotifier))
      .subscribe({
        next: (data) => {
          this.financeData = data
          this.loading = false
          this.show = true
        },
        error: () => {
          this.loading = false
          this.show = true
        },
      })
  }

  formatAmount(total: string, currency: string): string {
    const amount = parseFloat(total)
    if (isNaN(amount)) return total
    const cur = currency && currency.length === 3 ? currency : ''
    if (cur) {
      return new Intl.NumberFormat(undefined, {
        style: 'currency',
        currency: cur,
        minimumFractionDigits: 2,
      }).format(amount)
    }
    return amount.toFixed(2)
  }

  get lastMonths(): FinanceMonthEntry[] {
    if (!this.financeData?.by_month) return []
    return [...this.financeData.by_month].slice(-12)
  }

  get topCorrespondents(): FinanceCorrespondentEntry[] {
    if (!this.financeData?.by_correspondent) return []
    return this.financeData.by_correspondent.slice(0, 10)
  }

  get hasData(): boolean {
    return (this.financeData?.total_by_currency?.length ?? 0) > 0
  }
}
