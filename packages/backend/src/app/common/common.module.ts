import { Module } from "@nestjs/common";
import { AuthModule } from "./auth/auth.module";
import { CardsModule } from "./cards/cards.module";
import { ProjectsModule } from "./projects/projects.module";
import { SpacesModule } from "./spaces/spaces.module";
import { UsersModule } from "./users/users.module";
import { ViewsModule } from "./views/views.module";
import { WorkspacesModule } from "./workspaces/workspaces.module";
import { ListsModule } from "./lists/lists.module";
import { HelpersModule } from "./helpers/helpers.module";
import { FieldsModule } from "./fields/fields.module";
import { FiltersModule } from "./filters/filters.module";
import { ClsModule } from "nestjs-cls";
import { CardTypesModule } from "./card-types/card.types.module";
import { MailerModule } from "./mailer/mailer.module";
import { ConfigModule, ConfigService } from "@nestjs/config";
import { FilesModule } from "./files/files.module";
import { AutomationsModule } from "./automations/automations.module";
import { BullModule } from "@nestjs/bull";
import { Redis } from "ioredis";
import { NotificationModule } from "./notifications/notification.module";
import { WatcherModule } from "./watchers/watcher.module";
import { UserIntegrationModule } from "./user-integrations/user.integration.module";
import { CollaborationModule } from "./collaboration/collaboration.module";
import { SocketModule } from "./sockets/socket.module";

@Module({
    imports: [
        ClsModule.forRoot({
            global: true,
            middleware: {
                mount: true,
            },
        }),
        BullModule.forRootAsync({
            imports: [ConfigModule],
            useFactory: async (configService: ConfigService) => {
                const redisOptions = {
                    host: configService.get<string>("TW_REDIS_HOST"),
                    port: configService.get<number>("TW_REDIS_PORT"),
                    username:
                        configService.get<string>("TW_REDIS_USERNAME") ||
                        undefined,
                    password:
                        configService.get<string>("TW_REDIS_PASSWORD") ||
                        undefined,
                    tls: configService.get<boolean>("TW_REDIS_TLS")
                        ? {}
                        : undefined,
                    // Limit retries, allow offline queue to avoid write errors before connect
                    maxRetriesPerRequest: 2,
                    enableOfflineQueue: true,
                    retryStrategy: (times: number) =>
                        Math.min(times * 1000, 10000),
                } as const;

                const connections = new Map<string, Redis>();

                return {
                    createClient: (
                        type: "client" | "subscriber" | "bclient"
                    ) => {
                        if (!connections.has(type)) {
                            connections.set(
                                type,
                                new Redis(redisOptions as any)
                            );
                        }
                        return connections.get(type);
                    },
                };
            },
            inject: [ConfigService],
        }),
        AuthModule,
        CardsModule,
        WorkspacesModule,
        ProjectsModule,
        SpacesModule,
        ListsModule,
        UsersModule,
        ViewsModule,
        HelpersModule,
        FieldsModule,
        FiltersModule,
        CardTypesModule,
        MailerModule,
        FilesModule,
        AutomationsModule,
        NotificationModule,
        WatcherModule,
        UserIntegrationModule,
        CollaborationModule,
        SocketModule,
    ],
    controllers: [],
    providers: [],
    exports: [],
})
export class CommonModule {}
