import { ComponentFixture, TestBed } from '@angular/core/testing'

import {
  HttpTestingController,
  provideHttpClientTesting,
} from '@angular/common/http/testing'
import { provideHttpClient } from '@angular/common/http'
import { RouterModule } from '@angular/router'
import { NgbPopoverModule } from '@ng-bootstrap/ng-bootstrap'
import { FinanceComponent, FinanceData } from './finance.component'
import { environment } from 'src/environments/environment'
import { PageHeaderComponent } from '../common/page-header/page-header.component'
import { NgxBootstrapIconsModule, allIcons } from 'ngx-bootstrap-icons'
import { IfPermissionsDirective } from 'src/app/directives/if-permissions.directive'
import { PermissionsService } from 'src/app/services/permissions.service'

const mockFinanceData: FinanceData = {
  total_by_currency: [
    { currency: 'EUR', total: '1234.56', count: 5 },
    { currency: 'USD', total: '789.00', count: 2 },
  ],
  by_month: [
    { month: '2024-01', currency: 'EUR', total: '200.00', count: 1 },
    { month: '2024-02', currency: 'EUR', total: '1034.56', count: 4 },
  ],
  by_correspondent: [
    {
      correspondent_id: 1,
      correspondent_name: 'Amazon',
      currency: 'EUR',
      total: '500.00',
      count: 3,
    },
    {
      correspondent_id: null,
      correspondent_name: null,
      currency: 'EUR',
      total: '734.56',
      count: 2,
    },
  ],
  by_field: [
    {
      field_id: 1,
      field_name: 'Invoice Amount',
      currency: 'EUR',
      total: '1234.56',
      count: 5,
    },
  ],
  recent_documents: [
    {
      id: 42,
      title: 'Invoice from Amazon',
      created: '2024-02-15T00:00:00Z',
      correspondent_id: 1,
      correspondent_name: 'Amazon',
    },
  ],
}

describe('FinanceComponent', () => {
  let component: FinanceComponent
  let fixture: ComponentFixture<FinanceComponent>
  let httpTestingController: HttpTestingController

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [
        FinanceComponent,
        RouterModule.forRoot([]),
        NgbPopoverModule,
        NgxBootstrapIconsModule.pick(allIcons),
        PageHeaderComponent,
        IfPermissionsDirective,
      ],
      providers: [
        provideHttpClient(),
        provideHttpClientTesting(),
        {
          provide: PermissionsService,
          useValue: {
            currentUserCan: jest.fn().mockReturnValue(true),
            currentUserHasObjectPermissions: jest.fn().mockReturnValue(true),
            currentUserOwnsObject: jest.fn().mockReturnValue(true),
          },
        },
      ],
    }).compileComponents()

    httpTestingController = TestBed.inject(HttpTestingController)
    fixture = TestBed.createComponent(FinanceComponent)
    component = fixture.componentInstance
  })

  afterEach(() => {
    httpTestingController.verify()
  })

  it('should create', () => {
    fixture.detectChanges()
    const req = httpTestingController.expectOne(
      `${environment.apiBaseUrl}finance/`
    )
    req.flush(mockFinanceData)
    expect(component).toBeTruthy()
  })

  it('should load and display finance data', () => {
    fixture.detectChanges()
    const req = httpTestingController.expectOne(
      `${environment.apiBaseUrl}finance/`
    )
    req.flush(mockFinanceData)
    fixture.detectChanges()

    expect(component.financeData).toEqual(mockFinanceData)
    expect(component.hasData).toBeTruthy()
    expect(component.loading).toBeFalsy()
    expect(component.show).toBeTruthy()
  })

  it('should show no-data message when no monetary data exists', () => {
    fixture.detectChanges()
    const req = httpTestingController.expectOne(
      `${environment.apiBaseUrl}finance/`
    )
    req.flush({
      total_by_currency: [],
      by_month: [],
      by_correspondent: [],
      by_field: [],
      recent_documents: [],
    })
    fixture.detectChanges()

    expect(component.hasData).toBeFalsy()
  })

  it('should format amounts correctly with currency', () => {
    expect(component.formatAmount('1234.56', 'EUR')).toContain('1')
    expect(component.formatAmount('invalid', 'EUR')).toEqual('invalid')
  })

  it('should format amounts without currency code', () => {
    const result = component.formatAmount('100.50', '')
    expect(result).toEqual('100.50')
  })

  it('should return last 12 months', () => {
    component.financeData = mockFinanceData
    expect(component.lastMonths.length).toBeLessThanOrEqual(12)
    expect(component.lastMonths).toEqual(mockFinanceData.by_month)
  })

  it('should return top 10 correspondents', () => {
    component.financeData = mockFinanceData
    expect(component.topCorrespondents.length).toBeLessThanOrEqual(10)
  })

  it('should handle HTTP error gracefully', () => {
    fixture.detectChanges()
    const req = httpTestingController.expectOne(
      `${environment.apiBaseUrl}finance/`
    )
    req.error(new ProgressEvent('error'))
    fixture.detectChanges()

    expect(component.loading).toBeFalsy()
    expect(component.show).toBeTruthy()
    expect(component.hasData).toBeFalsy()
  })
})
