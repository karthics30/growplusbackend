import { Module } from '@nestjs/common';
import { APP_GUARD } from '@nestjs/core';
import { TypeOrmModule } from '@nestjs/typeorm';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { UserModule } from './modules/users/user/user.module';
import { AuthModule } from './modules/auth/auth.module';
import * as fs from 'fs';
import * as path from 'path';
import { AuthGuard } from './common/guards/auth.guards';
// import { getDataFromJsonFile } from './common/utils/fileUtils';
import { SharedModule } from './common/modules/shared.module';
import { dataSourceOptions } from './db/dataSource/typeorm.module';
import { RoleModule } from 'modules/RBAC/role/role.module';
import { ActionsModule } from './modules/RBAC/actions/actions.module';
import { MenuCreatorModule } from './modules/RBAC/menu-creator/menu-creator.module';
import { MenuModulesModule } from './modules/RBAC/menu-creator/menu-modules.module';
import { MenuScreensModule } from './modules/RBAC/menu-creator/menu-screens.module';
import { ConfigModule } from '@nestjs/config';

import { ScheduleModule } from '@nestjs/schedule';
import { TasksModule } from 'common/tasks/tasks.module';
import { ServeStaticModule } from '@nestjs/serve-static';
import { EmailModule } from './email/email.module';
import { EmailCampaignModule } from './modules/email-campaign/email-campaign.module';
import { OrganizationModule } from './modules/organization/organization.module';
// import { OrganizationModule } from './modules/organization/organization.module';
import { EmployeeModule } from './modules/employee/employee.module';
import { AssetModule } from './modules/asset/asset.module';
import { InventoryModule } from './modules/inventory/inventory.module';
import { ComplaintsModule } from './modules/complaints/complaints.module';
import { DashboardModule } from './modules/dashboard/dashboard.module';
import { RequirementModule } from './modules/recruitment/requirement/requirement.module';
import { CandidateApplicationModule } from './modules/recruitment/candidate_application/candidate_application.module';
import { LeaveRequestModule } from './modules/leave/leave-request/leave-request.module';
// import { LeaveBalanceModule } from './modules/leave/leave-balance/leave-balance.module';
import { ManagerCalendarModule } from './modules/leave/manager-calendar/manager-calendar.module';
import { AdminDashboardModule } from './modules/leave/admin-dashboard/admin-dashboard.module';
import { LeaveHistoryModule } from './modules/leave/leave-history/leave-history.module';
import { MasterModule } from './modules/leave/master/master.module';
import { AttendanceModule } from './modules/attendance/attendance/attendance.module';
import { AttendanceStatusModule } from './modules/attendance/attendance_status/attendance_status.module';
import { EmployeeEodModule } from './modules/attendance/employee_eod/employee_eod.module';
import { TimesheetmasterModule } from './modules/timesheet/timesheetmaster/timesheetmaster.module';
import { TimesheetModule } from 'modules/timesheet/timesheet/timesheet.module';
import { TimeSheetMaster } from 'modules/timesheet/timesheetmaster/entities/timesheetmaster.entity';
import { ProjectsModule } from './modules/project/projects/projects.module';
import { TeamModule } from './modules/project/team/team.module';
import { AppraisalCycleModule } from './modules/appraisal/masters/appraisal-cycle/appraisal-cycle.module';
import { EmployeeAppraisalCycle } from 'modules/appraisal/masters/appraisal-cycle/entities/employee-appraisal-cycle.entity';
import { AppraisalGoalsModule } from './modules/appraisal/masters/appraisal-goals/appraisal-goals.module';
import { EmployeeAppraisalGoalModule } from './modules/appraisal/employee-appraisal-goal/employee-appraisal-goal.module';
import { KraModule } from './modules/appraisal/masters/kra/kra.module';
import { RatingModule } from './modules/appraisal/masters/rating/rating.module';
import { SelfAppraisalModule } from './modules/appraisal/self-appraisal/self-appraisal.module';
import { NotificationModule } from './modules/notification/notification.module';
import { NotificationGateway } from 'modules/notification/notification.gateway';
import { AnnouncementModule } from './modules/announcement/announcement.module';
import { RequestDemoModule } from './modules/request-demo/request-demo.module';
import { LicenseModule } from './modules/license/license.module';
import { LoggingModule } from 'common/logging/logging.module';
import { UsersModule } from 'modules/email-campaign/Login/users.module';

const environment = process.env.NODE_ENV || 'local'; // Default to 'local' if NODE_ENV is not set
// const configPath = path.resolve(__dirname, '../src/config/config.json'); // Path to your config file
// const config = getDataFromJsonFile(configPath);
// const config = JSON.parse(fs.readFileSync(configPath, 'utf-8'));
@Module({
  imports: [
    ScheduleModule.forRoot(),
    ConfigModule.forRoot({
      isGlobal: true,
    }),
    ServeStaticModule.forRoot({
      rootPath: path.join(__dirname, '../', 'public'), // Serve images statically
    }),
    TypeOrmModule.forRoot(dataSourceOptions),
    UserModule,
    AuthModule,
    SharedModule,
    RoleModule,
    ActionsModule,
    MenuCreatorModule,
    MenuModulesModule,
    MenuScreensModule,
    LoggingModule,
    ScheduleModule.forRoot(),
    TasksModule,
    EmailModule,
  EmailCampaignModule,
    OrganizationModule,
    EmployeeModule,
    AssetModule,
    InventoryModule,
    ComplaintsModule,
    DashboardModule,
    RequirementModule,
    CandidateApplicationModule,
    LeaveRequestModule,
    // LeaveBalanceModule,
    ManagerCalendarModule,
    AdminDashboardModule,
    LeaveHistoryModule,
    MasterModule,
    AttendanceModule,
    AttendanceStatusModule,
    EmployeeEodModule,
    TimesheetModule,
    TimesheetmasterModule,
    ProjectsModule,
    TeamModule,
    AppraisalCycleModule,
    AppraisalGoalsModule,
    EmployeeAppraisalGoalModule,
    KraModule,
    SharedModule,
    RatingModule,
    SelfAppraisalModule,
    NotificationModule,
    AnnouncementModule,
    RequestDemoModule,
    LicenseModule,
    UsersModule,
  ],
  controllers: [AppController],
  providers: [
    {
      provide: APP_GUARD,
      useClass: AuthGuard,
    },
    AppService,
  ],
})
export class AppModule {
  onModuleInit() {
    const publicDir = path.join(__dirname, '../', 'public');

    // Check if the public directory exists, if not, create it
    if (!fs.existsSync(publicDir)) {
      fs.mkdirSync(publicDir, { recursive: true });
    }
  }
}
