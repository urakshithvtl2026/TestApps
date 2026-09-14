import { Directive, Input, TemplateRef, ViewContainerRef, effect } from '@angular/core';
import { AuthService } from '../../core/auth/auth.service';
import { Role } from '../../core/models/user.model';

@Directive({
  selector: '[appHasRole]',
  standalone: true
})
export class HasRoleDirective {
  private roles: Role[] = [];
  private rendered = false;

  @Input() set appHasRole(roles: Role | Role[]) {
    this.roles = Array.isArray(roles) ? roles : [roles];
    this.updateView();
  }

  constructor(
    private templateRef: TemplateRef<any>,
    private viewContainer: ViewContainerRef,
    private auth: AuthService
  ) {
    effect(() => {
      this.auth.currentRole();
      this.updateView();
    });
  }

  private updateView(): void {
    const hasRole = this.auth.hasRole(...this.roles);
    if (hasRole && !this.rendered) {
      this.viewContainer.createEmbeddedView(this.templateRef);
      this.rendered = true;
    } else if (!hasRole && this.rendered) {
      this.viewContainer.clear();
      this.rendered = false;
    }
  }
}
