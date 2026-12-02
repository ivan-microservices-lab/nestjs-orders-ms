import { IsEnum, IsUUID } from "class-validator";
import { OrderStatusList } from "../enum/order.enum";
import { OrderStatus } from "../../generated/prisma/enums";


export class ChangeStatusDto{

    @IsUUID()
    id: string;

    @IsEnum(OrderStatusList, {
        message:'valid status are' + OrderStatusList
    })
    status: OrderStatus
}