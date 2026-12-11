import { Component, OnInit } from '@angular/core';
import { Store } from '@ngrx/store';
import { BaseComponent } from 'src/app/components/base/base.component';
import { UIState } from 'src/app/store/ui.states';
import { ScrollHelper } from 'src/app/services/helper/scroll-helper.services';
import { ViewportScroller } from '@angular/common';
import { ActivatedRoute, Router } from '@angular/router';
import { AuthService } from 'src/app/services/auth/auth.service';
import { MFAService } from 'src/app/services/auth/mfa.service';
import { SessionStorageKey } from 'src/app/constants/constant';
import { DataLayerService } from 'src/app/shared/data-layer.service';
import { SessionService } from 'src/app/shared/session.service';


@Component({
    selector: 'mfa-reset-notification',
    templateUrl: './send-mfa-reset-notification.html',
    styleUrls: ['./send-mfa-reset-notification.scss'],
    standalone: false
})
export class SendMFAResetNotificationComponent extends BaseComponent implements OnInit {
  sendError: boolean = false;
  resetToken: string = '';
  constructor(private route: ActivatedRoute, public router: Router, protected uiStore: Store<UIState>,
    private mfaService: MFAService, private authService: AuthService, private sessionService: SessionService,
    protected viewportScroller: ViewportScroller, protected scrollHelper: ScrollHelper, private dataLayerService: DataLayerService) {
    super(uiStore, viewportScroller, scrollHelper);
  }

  onNavigateLinkClick() {
    this.authService.logOutAndRedirect();
  }

  ngOnInit() {
    this.dataLayerService.pushPageViewEvent();
    this.route.queryParams.subscribe(para => {
      const incomingToken = para.token || para.u;
      if (incomingToken && incomingToken !== '') {
        this.resetToken = decodeURIComponent(incomingToken);
        sessionStorage.setItem(SessionStorageKey.MFAResetUserName, this.resetToken);
      }
      else {
        this.resetToken = sessionStorage.getItem(SessionStorageKey.MFAResetUserName) ?? '';
      }

      if (!this.resetToken) {
        this.sendError = true;
        return;
      }

      this.mfaService.sendResetMFANotification(this.resetToken).toPromise().then(() => {
        this.router.navigateByUrl('mfaresetnotification/success');
      }).catch((error: any) => {
        this.sendError = true;
      });
    });
  }
}
