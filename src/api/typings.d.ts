declare namespace API {
  type AddressAddRequest = {
    receiverName?: string
    receiverPhone?: string
    province?: string
    city?: string
    district?: string
    detailAddress?: string
    defaultFlag?: number
  }

  type AddressUpdateRequest = {
    receiverName?: string
    receiverPhone?: string
    province?: string
    city?: string
    district?: string
    detailAddress?: string
    defaultFlag?: number
    id?: string
  }

  type AddressVO = {
    id?: string
    receiverName?: string
    receiverPhone?: string
    province?: string
    city?: string
    district?: string
    detailAddress?: string
    defaultFlag?: number
  }

  type AdminQueryRequest = {
    current?: number
    pageSize?: number
    sortField?: string
    sortOrder?: string
    keyword?: string
    userRole?: string
    userStatus?: number
    auditStatus?: string
    shopStatus?: number
    articleType?: string
    publishStatus?: number
    dictCode?: string
    successFlag?: number
    parentId?: string
    categoryId?: string
    shelfStatus?: number
    specType?: string
  }

  type Article = {
    id?: string
    title?: string
    coverUrl?: string
    summary?: string
    content?: string
    articleType?: string
    merchantId?: string
    areaCode?: string
    batchId?: string
    auditStatus?: string
    auditOpinion?: string
    sort?: number
    publishStatus?: number
    createTime?: string
    updateTime?: string
    isDelete?: number
  }

  type ArticleDetailVO = {
    id?: string
    title?: string
    coverUrl?: string
    summary?: string
    content?: string
    articleType?: string
    merchantId?: string
    areaCode?: string
    batchId?: string
    auditStatus?: string
    auditOpinion?: string
    areaName?: string
    merchantName?: string
    createTime?: string
    batchList?: TraceBatchVO[]
    productList?: ProductVO[]
    batchSoldOut?: boolean
    batchTip?: string
  }

  type ArticleQueryRequest = {
    current?: number
    pageSize?: number
    sortField?: string
    sortOrder?: string
    articleType?: string
    keyword?: string
    merchantId?: string
    areaCode?: string
    batchId?: string
    auditStatus?: string
    pickSeason?: string
  }

  type ArticleVO = {
    id?: string
    title?: string
    coverUrl?: string
    summary?: string
    articleType?: string
    merchantId?: string
    areaCode?: string
    batchId?: string
    auditStatus?: string
    auditOpinion?: string
    areaName?: string
    merchantName?: string
    sort?: number
    createTime?: string
  }

  type Banner = {
    id?: string
    title?: string
    imageUrl?: string
    linkUrl?: string
    sort?: number
    publishStatus?: number
    createTime?: string
    updateTime?: string
    isDelete?: number
  }

  type BannerVO = {
    id?: string
    title?: string
    imageUrl?: string
    linkUrl?: string
    sort?: number
  }

  type BaseResponseArticleDetailVO = {
    code?: number
    data?: ArticleDetailVO
    message?: string
    traceId?: string
  }

  type BaseResponseBoolean = {
    code?: number
    data?: boolean
    message?: string
    traceId?: string
  }

  type BaseResponseCartQuoteVO = {
    code?: number
    data?: CartQuoteVO
    message?: string
    traceId?: string
  }

  type BaseResponseFarmerProfileVO = {
    code?: number
    data?: FarmerProfileVO
    message?: string
    traceId?: string
  }

  type BaseResponseFreightQuoteVO = {
    code?: number
    data?: FreightQuoteVO
    message?: string
    traceId?: string
  }

  type BaseResponseGroupTeamVO = {
    code?: number
    data?: GroupTeamVO
    message?: string
    traceId?: string
  }

  type BaseResponseHarvestBoardVO = {
    code?: number
    data?: HarvestBoardVO
    message?: string
    traceId?: string
  }

  type BaseResponseHarvestStatVO = {
    code?: number
    data?: HarvestStatVO
    message?: string
    traceId?: string
  }

  type BaseResponseHomeVO = {
    code?: number
    data?: HomeVO
    message?: string
    traceId?: string
  }

  type BaseResponseInteger = {
    code?: number
    data?: number
    message?: string
    traceId?: string
  }

  type BaseResponseListMerchantSkuVO = {
    code?: number
    data?: MerchantSkuVO[]
    message?: string
    traceId?: string
  }

  type BaseResponseListMerchantStatSpecVO = {
    code?: number
    data?: MerchantStatSpecVO[]
    message?: string
    traceId?: string
  }

  type BaseResponseListTraceNodeVO = {
    code?: number
    data?: TraceNodeVO[]
    message?: string
    traceId?: string
  }

  type BaseResponseLong = {
    code?: number
    data?: string
    message?: string
    traceId?: string
  }

  type BaseResponseMapStringObject = {
    code?: number
    data?: Record<string, any>
    message?: string
    traceId?: string
  }

  type BaseResponseMemberVO = {
    code?: number
    data?: MemberVO
    message?: string
    traceId?: string
  }

  type BaseResponseMerchantBatchDetailVO = {
    code?: number
    data?: MerchantBatchDetailVO
    message?: string
    traceId?: string
  }

  type BaseResponseMerchantStatSummaryVO = {
    code?: number
    data?: MerchantStatSummaryVO
    message?: string
    traceId?: string
  }

  type BaseResponseMerchantVO = {
    code?: number
    data?: MerchantVO
    message?: string
    traceId?: string
  }

  type BaseResponsePageResultAddressVO = {
    code?: number
    data?: PageResultAddressVO
    message?: string
    traceId?: string
  }

  type BaseResponsePageResultArticle = {
    code?: number
    data?: PageResultArticle
    message?: string
    traceId?: string
  }

  type BaseResponsePageResultArticleVO = {
    code?: number
    data?: PageResultArticleVO
    message?: string
    traceId?: string
  }

  type BaseResponsePageResultBanner = {
    code?: number
    data?: PageResultBanner
    message?: string
    traceId?: string
  }

  type BaseResponsePageResultCartVO = {
    code?: number
    data?: PageResultCartVO
    message?: string
    traceId?: string
  }

  type BaseResponsePageResultCategoryVO = {
    code?: number
    data?: PageResultCategoryVO
    message?: string
    traceId?: string
  }

  type BaseResponsePageResultCoupon = {
    code?: number
    data?: PageResultCoupon
    message?: string
    traceId?: string
  }

  type BaseResponsePageResultCouponVO = {
    code?: number
    data?: PageResultCouponVO
    message?: string
    traceId?: string
  }

  type BaseResponsePageResultDictItem = {
    code?: number
    data?: PageResultDictItem
    message?: string
    traceId?: string
  }

  type BaseResponsePageResultFavoriteVO = {
    code?: number
    data?: PageResultFavoriteVO
    message?: string
    traceId?: string
  }

  type BaseResponsePageResultFreightRuleVO = {
    code?: number
    data?: PageResultFreightRuleVO
    message?: string
    traceId?: string
  }

  type BaseResponsePageResultGroupTeamVO = {
    code?: number
    data?: PageResultGroupTeamVO
    message?: string
    traceId?: string
  }

  type BaseResponsePageResultMerchantOrderVO = {
    code?: number
    data?: PageResultMerchantOrderVO
    message?: string
    traceId?: string
  }

  type BaseResponsePageResultMerchantStatDayVO = {
    code?: number
    data?: PageResultMerchantStatDayVO
    message?: string
    traceId?: string
  }

  type BaseResponsePageResultMerchantVO = {
    code?: number
    data?: PageResultMerchantVO
    message?: string
    traceId?: string
  }

  type BaseResponsePageResultMessageVO = {
    code?: number
    data?: PageResultMessageVO
    message?: string
    traceId?: string
  }

  type BaseResponsePageResultOperateLog = {
    code?: number
    data?: PageResultOperateLog
    message?: string
    traceId?: string
  }

  type BaseResponsePageResultPaymentFlowVO = {
    code?: number
    data?: PageResultPaymentFlowVO
    message?: string
    traceId?: string
  }

  type BaseResponsePageResultPointLogVO = {
    code?: number
    data?: PageResultPointLogVO
    message?: string
    traceId?: string
  }

  type BaseResponsePageResultPresaleActivityVO = {
    code?: number
    data?: PageResultPresaleActivityVO
    message?: string
    traceId?: string
  }

  type BaseResponsePageResultPresaleOrderVO = {
    code?: number
    data?: PageResultPresaleOrderVO
    message?: string
    traceId?: string
  }

  type BaseResponsePageResultPriceBatch = {
    code?: number
    data?: PageResultPriceBatch
    message?: string
    traceId?: string
  }

  type BaseResponsePageResultPriceChangeLog = {
    code?: number
    data?: PageResultPriceChangeLog
    message?: string
    traceId?: string
  }

  type BaseResponsePageResultProduct = {
    code?: number
    data?: PageResultProduct
    message?: string
    traceId?: string
  }

  type BaseResponsePageResultProductSpec = {
    code?: number
    data?: PageResultProductSpec
    message?: string
    traceId?: string
  }

  type BaseResponsePageResultProductVO = {
    code?: number
    data?: PageResultProductVO
    message?: string
    traceId?: string
  }

  type BaseResponsePageResultPromotionActivityVO = {
    code?: number
    data?: PageResultPromotionActivityVO
    message?: string
    traceId?: string
  }

  type BaseResponsePageResultRefundOrderVO = {
    code?: number
    data?: PageResultRefundOrderVO
    message?: string
    traceId?: string
  }

  type BaseResponsePageResultReviewVO = {
    code?: number
    data?: PageResultReviewVO
    message?: string
    traceId?: string
  }

  type BaseResponsePageResultScheduleTaskLogVO = {
    code?: number
    data?: PageResultScheduleTaskLogVO
    message?: string
    traceId?: string
  }

  type BaseResponsePageResultTopicVO = {
    code?: number
    data?: PageResultTopicVO
    message?: string
    traceId?: string
  }

  type BaseResponsePageResultTraceBatch = {
    code?: number
    data?: PageResultTraceBatch
    message?: string
    traceId?: string
  }

  type BaseResponsePageResultTraceCodeVO = {
    code?: number
    data?: PageResultTraceCodeVO
    message?: string
    traceId?: string
  }

  type BaseResponsePageResultTraceScanLogVO = {
    code?: number
    data?: PageResultTraceScanLogVO
    message?: string
    traceId?: string
  }

  type BaseResponsePageResultTraceSegmentVO = {
    code?: number
    data?: PageResultTraceSegmentVO
    message?: string
    traceId?: string
  }

  type BaseResponsePageResultTradeOrderAdminVO = {
    code?: number
    data?: PageResultTradeOrderAdminVO
    message?: string
    traceId?: string
  }

  type BaseResponsePageResultTradeOrderVO = {
    code?: number
    data?: PageResultTradeOrderVO
    message?: string
    traceId?: string
  }

  type BaseResponsePageResultUploadFile = {
    code?: number
    data?: PageResultUploadFile
    message?: string
    traceId?: string
  }

  type BaseResponsePageResultUserCouponVO = {
    code?: number
    data?: PageResultUserCouponVO
    message?: string
    traceId?: string
  }

  type BaseResponsePageResultUserVO = {
    code?: number
    data?: PageResultUserVO
    message?: string
    traceId?: string
  }

  type BaseResponsePresaleOrderDetailVO = {
    code?: number
    data?: PresaleOrderDetailVO
    message?: string
    traceId?: string
  }

  type BaseResponseProductDetailVO = {
    code?: number
    data?: ProductDetailVO
    message?: string
    traceId?: string
  }

  type BaseResponseString = {
    code?: number
    data?: string
    message?: string
    traceId?: string
  }

  type BaseResponseTopicVO = {
    code?: number
    data?: TopicVO
    message?: string
    traceId?: string
  }

  type BaseResponseTraceVerifyVO = {
    code?: number
    data?: TraceVerifyVO
    message?: string
    traceId?: string
  }

  type BaseResponseTradeOrderDetailVO = {
    code?: number
    data?: TradeOrderDetailVO
    message?: string
    traceId?: string
  }

  type BaseResponseUserVO = {
    code?: number
    data?: UserVO
    message?: string
    traceId?: string
  }

  type CartAddRequest = {
    skuId?: string
    quantity?: number
  }

  type CartCheckRequest = {
    ids?: string[]
    checked?: number
  }

  type CartDeleteRequest = {
    id?: string
    ids?: string[]
  }

  type CartQuoteRequest = {
    addressId?: string
    province?: string
    userCouponId?: string
    useCoupon?: boolean
  }

  type CartQuoteVO = {
    goodsAmount?: number
    freightAmount?: number
    discountAmount?: number
    payAmount?: number
    freeShipping?: boolean
    ruleText?: string
    couponName?: string
    couponId?: string
    checkedCount?: number
  }

  type CartUpdateRequest = {
    id?: string
    quantity?: number
  }

  type CartVO = {
    id?: string
    productId?: string
    skuId?: string
    productName?: string
    skuName?: string
    coverUrl?: string
    priceMode?: string
    salePrice?: number
    quantity?: number
    stock?: number
    checked?: number
    lineAmount?: number
  }

  type Category = {
    id?: string
    name?: string
    parentId?: string
    sort?: number
    publishStatus?: number
    createTime?: string
    updateTime?: string
    isDelete?: number
  }

  type CategoryVO = {
    id?: string
    name?: string
    parentId?: string
    sort?: number
    publishStatus?: number
    parentName?: string
    createTime?: string
    children?: CategoryVO[]
  }

  type Coupon = {
    id?: string
    couponName?: string
    couponType?: string
    discountAmount?: number
    minAmount?: number
    validStart?: string
    validEnd?: string
    totalCount?: number
    claimedCount?: number
    perUserLimit?: number
    scopeType?: string
    couponStatus?: string
    publishStatus?: number
    createTime?: string
    updateTime?: string
    isDelete?: number
  }

  type CouponClaimRequest = {
    couponId?: string
  }

  type CouponGrantRequest = {
    couponId?: string
    userIds?: string[]
  }

  type CouponSaveRequest = {
    id?: string
    couponName?: string
    couponType?: string
    discountAmount?: number
    minAmount?: number
    validStart?: string
    validEnd?: string
    totalCount?: number
    perUserLimit?: number
    scopeType?: string
    scopeIds?: string[]
  }

  type CouponVO = {
    id?: string
    couponName?: string
    couponType?: string
    discountAmount?: number
    minAmount?: number
    claimed?: boolean
  }

  type DeleteRequest = {
    id?: string
  }

  type DictItem = {
    id?: string
    dictCode?: string
    itemName?: string
    itemValue?: string
    sort?: number
    createTime?: string
    updateTime?: string
    isDelete?: number
  }

  type exportDailyParams = {
    queryRequest: MerchantStatQueryRequest
  }

  type exportTradeOrderParams = {
    queryRequest: TradeOrderAdminQueryRequest
  }

  type exportUsingGETParams = {
    segmentId: string
    type?: string
  }

  type FarmerProfileVO = {
    merchantId?: string
    shopName?: string
    farmerName?: string
    areaCode?: string
    areaName?: string
    address?: string
    plantYears?: number
    plantArea?: string
    mainSpec?: string
    orchardImages?: string
    storyList?: ArticleVO[]
    productList?: ProductVO[]
    batchList?: TraceBatchVO[]
  }

  type FavoriteAddRequest = {
    productId?: string
  }

  type FavoriteVO = {
    id?: string
    productId?: string
    productName?: string
    coverUrl?: string
    price?: number
  }

  type FreightCalcRequest = {
    skuId?: string
    quantity?: number
    province?: string
  }

  type FreightQueryRequest = {
    current?: number
    pageSize?: number
    sortField?: string
    sortOrder?: string
    ruleName?: string
  }

  type FreightQuoteVO = {
    goodsAmount?: number
    freightAmount?: number
    payAmount?: number
    freeShipping?: boolean
    ruleText?: string
    stock?: number
  }

  type FreightRuleVO = {
    id?: string
    ruleName?: string
    inProvinceFee?: number
    outProvinceFee?: number
    freeAmount?: number
    activeStatus?: number
    createTime?: string
  }

  type FreightSaveRequest = {
    id?: string
    ruleName?: string
    inProvinceFee?: number
    outProvinceFee?: number
    freeAmount?: number
  }

  type getArticleVOByIdParams = {
    id: string
  }

  type getFarmerProfileVOByIdParams = {
    merchantId: string
  }

  type getGroupVOParams = {
    id: string
  }

  type getMyArticleVOByIdParams = {
    id: string
  }

  type getPresaleOrderVOByIdParams = {
    id: string
  }

  type getProductVOByIdParams = {
    id: string
  }

  type getTopicVOByIdParams = {
    id: string
  }

  type getTradeOrderVOByIdParams = {
    id: string
  }

  type GroupTeamVO = {
    id?: string
    activityId?: string
    activityName?: string
    productName?: string
    salePrice?: number
    needCount?: number
    joinedCount?: number
    remainCount?: number
    percent?: number
    teamStatus?: string
    leader?: boolean
    sharePath?: string
    memberNames?: string[]
  }

  type HarvestAlertVO = {
    alertType?: string
    level?: string
    title?: string
    detail?: string
    bizId?: string
    targetPath?: string
  }

  type HarvestAreaDetailVO = {
    batchId?: string
    batchNo?: string
    areaCode?: string
    areaName?: string
    plotName?: string
    pickDate?: string
    qty?: number
  }

  type HarvestBatchStockVO = {
    activityId?: string
    batchCode?: string
    title?: string
    merchantName?: string
    openPickDate?: string
    depositDeadline?: string
    totalStock?: number
    remainStock?: number
    daysToPick?: number
  }

  type HarvestBoardQueryRequest = {
    pickSeason?: string
    startDate?: string
    endDate?: string
    areaCode?: string
    plotName?: string
    fruitDiameter?: string
    grain?: string
    keyword?: string
    feedCurrent?: number
    feedPageSize?: number
  }

  type HarvestBoardVO = {
    startDate?: string
    endDate?: string
    grain?: string
    statTime?: string
    statNote?: string
    metrics?: HarvestMetricVO[]
    priceTrend?: HarvestTrendPointVO[]
    flows?: HarvestFlowPointVO[]
    areaShares?: HarvestShareVO[]
    areaDetails?: HarvestAreaDetailVO[]
    gradeShares?: HarvestShareVO[]
    feeds?: HarvestFeedVO[]
    feedTotal?: string
    alerts?: HarvestAlertVO[]
    subscribe?: HarvestSubscribeSummaryVO
    diameters?: string[]
    plots?: string[]
  }

  type HarvestFeedVO = {
    feedType?: string
    bizId?: string
    title?: string
    bizNo?: string
    amount?: number
    status?: string
    eventTime?: string
    targetPath?: string
  }

  type HarvestFlowPointVO = {
    label?: string
    supplyQty?: number
    spotQty?: number
    presaleQty?: number
    groupQty?: number
  }

  type HarvestMerchantStockVO = {
    merchantId?: string
    merchantName?: string
    batchCount?: number
    totalStock?: number
    soldStock?: number
    lockedStock?: number
    remainStock?: number
  }

  type HarvestMetricVO = {
    key?: string
    label?: string
    value?: number
    unit?: string
    hint?: string
    momRate?: number
    yoyRate?: number
    upIsGood?: boolean
    points?: number[]
  }

  type HarvestPricePointVO = {
    statDate?: string
    pieceCount?: number
    avgPrice?: number
  }

  type HarvestPushVO = {
    title?: string
    statusText?: string
    pushTime?: string
  }

  type HarvestShareVO = {
    name?: string
    code?: string
    qty?: number
  }

  type HarvestStatVO = {
    batchTotal?: number
    pickedBatchCount?: number
    waitingBatchCount?: number
    pickProgress?: number
    totalStock?: number
    soldStock?: number
    lockedStock?: number
    remainStock?: number
    avgPrice?: number
    pieceCount?: number
    priceTrend?: HarvestPricePointVO[]
    peakStartDate?: string
    peakEndDate?: string
    peakBatchCount?: number
    peakTip?: string
    merchantStocks?: HarvestMerchantStockVO[]
    batchStocks?: HarvestBatchStockVO[]
    statTime?: string
  }

  type HarvestSubscribeSummaryVO = {
    subscriberCount?: number
    pendingCount?: number
    note?: string
    pushes?: HarvestPushVO[]
  }

  type HarvestTrendPointVO = {
    label?: string
    salePrice?: number
    purchasePrice?: number
    marker?: string
  }

  type HomeVO = {
    bannerList?: BannerVO[]
    categoryList?: CategoryVO[]
    hotList?: ProductVO[]
    newList?: ProductVO[]
    directList?: ProductVO[]
    shelfList?: ProductVO[]
    noticeList?: ArticleVO[]
    newsList?: ArticleVO[]
    originList?: ArticleVO[]
    knowledgeList?: ArticleVO[]
    storyList?: ArticleVO[]
    topicList?: TopicVO[]
  }

  type MemberRuleSaveRequest = {
    orderPointRate?: number
    reviewPoint?: number
    photoPoint?: number
    pointPerYuan?: number
    maxDeductRate?: number
    maxDeductAmount?: number
    memberDayType?: string
    memberDayValue?: number
    memberDayDiscount?: number
    memberDayPointRate?: number
    silverSpend?: number
    silverDiscount?: number
    goldSpend?: number
    goldDiscount?: number
  }

  type MemberVO = {
    pointBalance?: number
    totalSpend?: number
    levelCode?: string
    levelName?: string
    discountRate?: number
    freeFreightAmount?: number
    memberDay?: boolean
    memberDayOff?: number
  }

  type Merchant = {
    id?: string
    userId?: string
    farmerName?: string
    phone?: string
    shopName?: string
    originAreaCode?: string
    address?: string
    licenseNo?: string
    licenseUrl?: string
    originProofUrl?: string
    originProof?: string
    plantYears?: number
    plantArea?: string
    mainSpec?: string
    orchardImages?: string
    auditStatus?: string
    auditNote?: string
    shopStatus?: number
    createTime?: string
    updateTime?: string
    isDelete?: number
  }

  type MerchantBatchDetailVO = {
    id?: string
    batchNo?: string
    productId?: string
    productName?: string
    originPlace?: string
    originAreaCode?: string
    pickDate?: string
    grade?: string
    plotName?: string
    inspectNote?: string
    batchStatus?: string
    auditStatus?: string
    auditNote?: string
    codeCount?: number
    activeCodeCount?: number
    sampleCodes?: string[]
    nodeList?: MerchantBatchNodeVO[]
  }

  type MerchantBatchNodeVO = {
    nodeType?: string
    nodeName?: string
    operateTime?: string
    note?: string
    codeCount?: number
  }

  type MerchantOrderVO = {
    id?: string
    orderNo?: string
    goodsAmount?: number
    freightAmount?: number
    discountAmount?: number
    payAmount?: number
    orderStatus?: string
    logisticsNo?: string
    refundStatus?: string
    createTime?: string
    itemList?: TradeOrderItemVO[]
    receiverName?: string
    receiverPhone?: string
    province?: string
    city?: string
    district?: string
    detailAddress?: string
  }

  type MerchantSkuVO = {
    id?: string
    productId?: string
    productName?: string
    skuName?: string
    priceMode?: string
    salePrice?: number
    stock?: number
    lockedStock?: number
    availableStock?: number
    safetyStock?: number
    warnFlag?: number
    shelfStatus?: number
    auditStatus?: string
    batchNo?: string
  }

  type MerchantStatDayVO = {
    statDate?: string
    amount?: number
    orderCount?: number
    waitingShipCount?: number
    topSkuName?: string
  }

  type MerchantStatQueryRequest = {
    current?: number
    pageSize?: number
    sortField?: string
    sortOrder?: string
    skuName?: string
    days?: number
  }

  type MerchantStatSpecVO = {
    skuName?: string
    amount?: number
    quantity?: number
  }

  type MerchantStatSummaryVO = {
    startDate?: string
    endDate?: string
    totalAmount?: number
    orderCount?: number
    avgAmount?: number
    deltaAmount?: number
    waitingShipCount?: number
    lowStockCount?: number
  }

  type MerchantTraceNodeRequest = {
    batchId?: string
    nodeType?: string
    note?: string
  }

  type MerchantVO = {
    id?: string
    userId?: string
    userAccount?: string
    userName?: string
    userPhone?: string
    farmerName?: string
    phone?: string
    shopName?: string
    originAreaCode?: string
    address?: string
    licenseNo?: string
    licenseUrl?: string
    originProofUrl?: string
    originProof?: string
    plantYears?: number
    plantArea?: string
    mainSpec?: string
    orchardImages?: string
    areaName?: string
    auditStatus?: string
    auditNote?: string
    shopStatus?: number
    createTime?: string
  }

  type MessageReadRequest = {
    id?: string
  }

  type MessageVO = {
    id?: string
    title?: string
    content?: string
    readFlag?: number
    createTime?: string
  }

  type OperateLog = {
    id?: string
    userId?: string
    userAccount?: string
    userName?: string
    userRole?: string
    actionName?: string
    actionDetail?: string
    successFlag?: number
    createTime?: string
    updateTime?: string
    isDelete?: number
  }

  type OrderAddRequest = {
    skuId?: string
    quantity?: number
    addressId?: string
    province?: string
    userCouponId?: string
  }

  type OrderIdRequest = {
    id?: string
  }

  type OrderPayRequest = {
    id?: string
    payChannel?: string
    userCouponId?: string
  }

  type OrderRefundRequest = {
    id?: string
    reason?: string
    evidenceUrls?: string
  }

  type OrderShipRequest = {
    id?: string
    logisticsNo?: string
  }

  type PageRequest = {
    current?: number
    pageSize?: number
    sortField?: string
    sortOrder?: string
  }

  type PageResultAddressVO = {
    list?: AddressVO[]
    total?: string
  }

  type PageResultArticle = {
    list?: Article[]
    total?: string
  }

  type PageResultArticleVO = {
    list?: ArticleVO[]
    total?: string
  }

  type PageResultBanner = {
    list?: Banner[]
    total?: string
  }

  type PageResultCartVO = {
    list?: CartVO[]
    total?: string
  }

  type PageResultCategoryVO = {
    list?: CategoryVO[]
    total?: string
  }

  type PageResultCoupon = {
    list?: Coupon[]
    total?: string
  }

  type PageResultCouponVO = {
    list?: CouponVO[]
    total?: string
  }

  type PageResultDictItem = {
    list?: DictItem[]
    total?: string
  }

  type PageResultFavoriteVO = {
    list?: FavoriteVO[]
    total?: string
  }

  type PageResultFreightRuleVO = {
    list?: FreightRuleVO[]
    total?: string
  }

  type PageResultGroupTeamVO = {
    list?: GroupTeamVO[]
    total?: string
  }

  type PageResultMerchantOrderVO = {
    list?: MerchantOrderVO[]
    total?: string
  }

  type PageResultMerchantStatDayVO = {
    list?: MerchantStatDayVO[]
    total?: string
  }

  type PageResultMerchantVO = {
    list?: MerchantVO[]
    total?: string
  }

  type PageResultMessageVO = {
    list?: MessageVO[]
    total?: string
  }

  type PageResultOperateLog = {
    list?: OperateLog[]
    total?: string
  }

  type PageResultPaymentFlowVO = {
    list?: PaymentFlowVO[]
    total?: string
  }

  type PageResultPointLogVO = {
    list?: PointLogVO[]
    total?: string
  }

  type PageResultPresaleActivityVO = {
    list?: PresaleActivityVO[]
    total?: string
  }

  type PageResultPresaleOrderVO = {
    list?: PresaleOrderVO[]
    total?: string
  }

  type PageResultPriceBatch = {
    list?: PriceBatch[]
    total?: string
  }

  type PageResultPriceChangeLog = {
    list?: PriceChangeLog[]
    total?: string
  }

  type PageResultProduct = {
    list?: Product[]
    total?: string
  }

  type PageResultProductSpec = {
    list?: ProductSpec[]
    total?: string
  }

  type PageResultProductVO = {
    list?: ProductVO[]
    total?: string
  }

  type PageResultPromotionActivityVO = {
    list?: PromotionActivityVO[]
    total?: string
  }

  type PageResultRefundOrderVO = {
    list?: RefundOrderVO[]
    total?: string
  }

  type PageResultReviewVO = {
    list?: ReviewVO[]
    total?: string
  }

  type PageResultScheduleTaskLogVO = {
    list?: ScheduleTaskLogVO[]
    total?: string
  }

  type PageResultTopicVO = {
    list?: TopicVO[]
    total?: string
  }

  type PageResultTraceBatch = {
    list?: TraceBatch[]
    total?: string
  }

  type PageResultTraceCodeVO = {
    list?: TraceCodeVO[]
    total?: string
  }

  type PageResultTraceScanLogVO = {
    list?: TraceScanLogVO[]
    total?: string
  }

  type PageResultTraceSegmentVO = {
    list?: TraceSegmentVO[]
    total?: string
  }

  type PageResultTradeOrderAdminVO = {
    list?: TradeOrderAdminVO[]
    total?: string
  }

  type PageResultTradeOrderVO = {
    list?: TradeOrderVO[]
    total?: string
  }

  type PageResultUploadFile = {
    list?: UploadFile[]
    total?: string
  }

  type PageResultUserCouponVO = {
    list?: UserCouponVO[]
    total?: string
  }

  type PageResultUserVO = {
    list?: UserVO[]
    total?: string
  }

  type PaymentFlowQueryRequest = {
    current?: number
    pageSize?: number
    sortField?: string
    sortOrder?: string
    orderId?: string
    orderType?: string
    bizType?: string
    payStatus?: string
    createTimeStart?: string
    createTimeEnd?: string
  }

  type PaymentFlowVO = {
    id?: string
    flowNo?: string
    userId?: string
    orderId?: string
    orderType?: string
    bizType?: string
    amount?: number
    payChannel?: string
    payStatus?: string
    payTime?: string
  }

  type PointLogVO = {
    changeAmount?: number
    reason?: string
    createTime?: string
  }

  type PointRedeemRequest = {
    points?: number
  }

  type PresaleActivityQueryRequest = {
    current?: number
    pageSize?: number
    sortField?: string
    sortOrder?: string
    title?: string
    productId?: string
  }

  type PresaleActivitySaveRequest = {
    id?: string
    productId?: string
    title?: string
    openPickDate?: string
    expectShipDate?: string
    depositRatio?: number
    totalStock?: number
    skuId?: string
    batchCode?: string
    depositForfeit?: number
    depositDeadline?: string
    balanceDeadline?: string
  }

  type PresaleActivityVO = {
    id?: string
    productId?: string
    productName?: string
    title?: string
    openPickDate?: string
    expectShipDate?: string
    depositRatio?: number
    totalStock?: number
    soldStock?: number
    lockedStock?: number
    remainStock?: number
    skuId?: string
    batchCode?: string
    depositForfeit?: number
    depositDeadline?: string
    balanceDeadline?: string
    status?: number
  }

  type PresaleBindTraceRequest = {
    id?: string
    traceCodeIds?: string[]
  }

  type PresaleFinishRequest = {
    id?: string
    score?: number
    content?: string
  }

  type PresaleOrderAddRequest = {
    presaleActivityId?: string
    quantity?: number
    addressId?: string
  }

  type PresaleOrderDetailVO = {
    id?: string
    presaleActivityId?: string
    activityTitle?: string
    openPickDate?: string
    orderNo?: string
    quantity?: number
    totalAmount?: number
    depositAmount?: number
    balanceAmount?: number
    presaleStatus?: string
    depositPaidTime?: string
    balancePaidTime?: string
    addressId?: string
    logisticsNo?: string
    depositForfeit?: number
    closeRemark?: string
    createTime?: string
    flowList?: PaymentFlowVO[]
  }

  type PresaleOrderQueryRequest = {
    current?: number
    pageSize?: number
    sortField?: string
    sortOrder?: string
    orderNo?: string
    presaleStatus?: string
  }

  type PresaleOrderVO = {
    id?: string
    presaleActivityId?: string
    activityTitle?: string
    openPickDate?: string
    orderNo?: string
    quantity?: number
    totalAmount?: number
    depositAmount?: number
    balanceAmount?: number
    presaleStatus?: string
    depositPaidTime?: string
    balancePaidTime?: string
    addressId?: string
    logisticsNo?: string
    depositForfeit?: number
    closeRemark?: string
    createTime?: string
  }

  type PresalePayRequest = {
    id?: string
    payChannel?: string
  }

  type PresaleShipRequest = {
    id?: string
    logisticsNo?: string
  }

  type PresaleStockRequest = {
    id?: string
    totalStock?: number
  }

  type PriceBatch = {
    id?: string
    batchName?: string
    priceMode?: string
    priceValue?: number
    batchStatus?: string
    operatorId?: string
    appliedTime?: string
    rollbackTime?: string
    createTime?: string
    updateTime?: string
    isDelete?: number
  }

  type PriceBatchAddRequest = {
    id?: string
    batchName?: string
    priceMode?: string
    priceValue?: number
    skuIds?: string[]
  }

  type PriceChangeLog = {
    id?: string
    batchId?: string
    skuId?: string
    beforePrice?: number
    afterPrice?: number
    changeType?: string
    operatorId?: string
    remark?: string
    createTime?: string
    updateTime?: string
    isDelete?: number
  }

  type Product = {
    id?: string
    categoryId?: string
    merchantId?: string
    name?: string
    coverUrl?: string
    origin?: string
    spec?: string
    price?: number
    grade?: string
    fruitDiameter?: string
    netWeight?: string
    pickTime?: string
    freshNote?: string
    detailText?: string
    hotFlag?: number
    hotSort?: number
    newFlag?: number
    newSort?: number
    directFlag?: number
    directSort?: number
    shelfStatus?: number
    auditStatus?: string
    auditNote?: string
    createTime?: string
    updateTime?: string
    isDelete?: number
  }

  type ProductAddRequest = {
    categoryId?: string
    name?: string
    coverUrl?: string
    origin?: string
    spec?: string
    price?: number
    grade?: string
    fruitDiameter?: string
    netWeight?: string
    pickTime?: string
    freshNote?: string
    detailText?: string
    priceMode?: string
    stock?: number
    hotFlag?: number
    newFlag?: number
    directFlag?: number
    imageUrls?: string[]
  }

  type ProductDetailVO = {
    id?: string
    merchantId?: string
    merchantName?: string
    shopName?: string
    name?: string
    coverUrl?: string
    origin?: string
    grade?: string
    fruitDiameter?: string
    netWeight?: string
    pickTime?: string
    freshNote?: string
    detailText?: string
    price?: number
    freightText?: string
    skuList?: ProductSkuVO[]
    traceList?: TraceBatchVO[]
  }

  type ProductQueryRequest = {
    current?: number
    pageSize?: number
    sortField?: string
    sortOrder?: string
    keyword?: string
    searchScope?: string
    categoryId?: string
    minPrice?: number
    maxPrice?: number
    hotFlag?: number
    newFlag?: number
    directFlag?: number
  }

  type ProductSafetyStockRequest = {
    skuId?: string
    safetyStock?: number
  }

  type ProductShelfRequest = {
    id?: string
    shelfStatus?: number
  }

  type ProductSkuVO = {
    id?: string
    skuName?: string
    priceMode?: string
    salePrice?: number
    weightJin?: number
    stock?: number
  }

  type ProductSpec = {
    id?: string
    specType?: string
    specName?: string
    specValue?: string
    sort?: number
    publishStatus?: number
    createTime?: string
    updateTime?: string
    isDelete?: number
  }

  type ProductStockBatchRequest = {
    items?: ProductStockUpdateRequest[]
  }

  type ProductStockUpdateRequest = {
    skuId?: string
    stock?: number
  }

  type ProductUpdateRequest = {
    categoryId?: string
    name?: string
    coverUrl?: string
    origin?: string
    spec?: string
    price?: number
    grade?: string
    fruitDiameter?: string
    netWeight?: string
    pickTime?: string
    freshNote?: string
    detailText?: string
    priceMode?: string
    stock?: number
    hotFlag?: number
    newFlag?: number
    directFlag?: number
    imageUrls?: string[]
    id?: string
  }

  type ProductVO = {
    id?: string
    categoryId?: string
    name?: string
    coverUrl?: string
    origin?: string
    spec?: string
    price?: number
    hotFlag?: number
    newFlag?: number
    directFlag?: number
  }

  type PromotionActionRequest = {
    activityId?: string
    teamId?: string
    quantity?: number
  }

  type PromotionActivityVO = {
    id?: string
    activityName?: string
    activityType?: string
    productName?: string
    salePrice?: number
    originPrice?: number
    stock?: number
    groupSize?: number
    minQuantity?: number
    skuId?: string
    startTime?: string
    endTime?: string
    limitPerUser?: number
    soldCount?: number
    activityStatus?: string
    groupHours?: number
  }

  type PromotionSaveRequest = {
    id?: string
    activityName?: string
    activityType?: string
    skuId?: string
    productId?: string
    productName?: string
    salePrice?: number
    originPrice?: number
    stock?: number
    startTime?: string
    endTime?: string
    limitPerUser?: number
    minQuantity?: number
    groupSize?: number
    groupHours?: number
  }

  type RefundAuditRequest = {
    refundId?: string
    pass?: boolean
    auditRemark?: string
  }

  type RefundOrderQueryRequest = {
    current?: number
    pageSize?: number
    sortField?: string
    sortOrder?: string
    refundStatus?: string
    orderNo?: string
    createTimeStart?: string
    createTimeEnd?: string
  }

  type RefundOrderVO = {
    id?: string
    orderId?: string
    orderNo?: string
    refundNo?: string
    userId?: string
    userName?: string
    refundAmount?: number
    refundReason?: string
    evidenceUrls?: string
    refundStatus?: string
    auditUserId?: string
    auditTime?: string
    auditRemark?: string
    createTime?: string
  }

  type ReviewAddRequest = {
    orderId?: string
    productId?: string
    content?: string
    score?: number
    imageUrls?: string
  }

  type ReviewMerchantQueryRequest = {
    current?: number
    pageSize?: number
    sortField?: string
    sortOrder?: string
    productName?: string
    score?: number
    replyStatus?: string
  }

  type ReviewQueryRequest = {
    current?: number
    pageSize?: number
    sortField?: string
    sortOrder?: string
    productId?: string
  }

  type ReviewReplyRequest = {
    reviewId?: string
    content?: string
  }

  type ReviewVO = {
    id?: string
    productId?: string
    productName?: string
    content?: string
    score?: number
    imageUrls?: string
    replyContent?: string
    replyTime?: string
    createTime?: string
  }

  type ScheduleTaskLogQueryRequest = {
    current?: number
    pageSize?: number
    sortField?: string
    sortOrder?: string
    taskCode?: string
    runStatus?: string
  }

  type ScheduleTaskLogVO = {
    id?: string
    taskCode?: string
    bizId?: string
    runStatus?: string
    resultMessage?: string
    runTime?: string
    createTime?: string
  }

  type shipSheetParams = {
    id: string
  }

  type Topic = {
    id?: string
    title?: string
    coverUrl?: string
    summary?: string
    articleIds?: string
    batchIds?: string
    sort?: number
    publishStatus?: number
    createTime?: string
    updateTime?: string
    isDelete?: number
  }

  type TopicVO = {
    id?: string
    title?: string
    coverUrl?: string
    summary?: string
    sort?: number
    publishStatus?: number
    articleIds?: string
    batchIds?: string
    createTime?: string
    articleList?: ArticleVO[]
    batchList?: PresaleActivityVO[]
  }

  type TraceBatch = {
    id?: string
    productId?: string
    batchNo?: string
    originPlace?: string
    pickDate?: string
    inspectNote?: string
    originAreaCode?: string
    grade?: string
    plotName?: string
    batchStatus?: string
    merchantId?: string
    auditStatus?: string
    auditNote?: string
    createTime?: string
    updateTime?: string
    isDelete?: number
  }

  type TraceBatchAddRequest = {
    productId?: string
    batchNo?: string
    originPlace?: string
    originAreaCode?: string
    pickDate?: string
    grade?: string
    plotName?: string
    inspectNote?: string
  }

  type TraceBatchVO = {
    batchNo?: string
    originPlace?: string
    pickDate?: string
    inspectNote?: string
  }

  type TraceBindRequest = {
    id?: string
    batchId?: string
    skuId?: string
  }

  type TraceCodeAddRequest = {
    batchId?: string
    skuId?: string
    quantity?: number
    maxScanCount?: number
  }

  type TraceCodeQueryRequest = {
    current?: number
    pageSize?: number
    sortField?: string
    sortOrder?: string
    traceCode?: string
    codeStatus?: string
    batchId?: string
    skuId?: string
    segmentId?: string
    originAreaCode?: string
  }

  type TraceCodeVO = {
    id?: string
    traceCode?: string
    segmentId?: string
    batchId?: string
    skuId?: string
    originAreaCode?: string
    codeStatus?: string
    maxScanCount?: number
    scanCount?: number
    chainHash?: string
  }

  type TraceNodeAddRequest = {
    traceCodeId?: string
    nodeType?: string
    note?: string
    operateTime?: string
    evidenceUrl?: string
    correctSeq?: number
  }

  type TraceNodeVO = {
    id?: string
    seq?: number
    nodeType?: string
    nodeName?: string
    operateTime?: string
    note?: string
    evidenceUrl?: string
  }

  type TraceScanLogVO = {
    id?: string
    traceCodeId?: string
    inputCode?: string
    result?: string
    resultReason?: string
    clientIp?: string
    scanTime?: string
  }

  type TraceSegmentVO = {
    id?: string
    segmentNo?: string
    batchId?: string
    skuId?: string
    quantity?: number
    startCode?: string
    endCode?: string
    segmentStatus?: string
  }

  type TraceVerifyRequest = {
    code?: string
  }

  type TraceVerifyVO = {
    result?: string
    resultReason?: string
    brokenSeq?: number
    missing?: string[]
    orderBroken?: boolean
    traceCode?: string
    skuName?: string
    originAreaName?: string
    giMark?: boolean
    scanCount?: number
    maxScanCount?: number
    relatedArticles?: ArticleVO[]
    nodes?: TraceNodeVO[]
  }

  type TraceVoidRequest = {
    id?: string
    voidReason?: string
  }

  type TradeOrderAdminQueryRequest = {
    current?: number
    pageSize?: number
    sortField?: string
    sortOrder?: string
    orderNo?: string
    receiverPhone?: string
    receiverName?: string
    orderStatus?: string[]
    refundStatus?: string
    payChannel?: string
    minPayAmount?: number
    maxPayAmount?: number
    createTimeStart?: string
    createTimeEnd?: string
  }

  type TradeOrderAdminVO = {
    id?: string
    orderNo?: string
    goodsAmount?: number
    freightAmount?: number
    discountAmount?: number
    payAmount?: number
    orderStatus?: string
    logisticsNo?: string
    refundStatus?: string
    createTime?: string
    itemList?: TradeOrderItemVO[]
    userName?: string
    receiverName?: string
    receiverPhone?: string
    payChannel?: string
    payTime?: string
    itemCount?: number
    refundNo?: string
  }

  type TradeOrderDetailVO = {
    id?: string
    orderNo?: string
    goodsAmount?: number
    freightAmount?: number
    discountAmount?: number
    payAmount?: number
    orderStatus?: string
    payChannel?: string
    payTime?: string
    logisticsNo?: string
    receiverName?: string
    receiverPhone?: string
    province?: string
    city?: string
    district?: string
    detailAddress?: string
    refundStatus?: string
    refundReason?: string
    createTime?: string
    itemList?: TradeOrderItemVO[]
  }

  type TradeOrderItemVO = {
    productId?: string
    skuId?: string
    productName?: string
    skuName?: string
    salePrice?: number
    quantity?: number
    lineAmount?: number
  }

  type TradeOrderVO = {
    id?: string
    orderNo?: string
    goodsAmount?: number
    freightAmount?: number
    discountAmount?: number
    payAmount?: number
    orderStatus?: string
    logisticsNo?: string
    refundStatus?: string
    createTime?: string
    itemList?: TradeOrderItemVO[]
  }

  type UploadFile = {
    id?: string
    userId?: string
    fileName?: string
    fileUrl?: string
    createTime?: string
    updateTime?: string
    isDelete?: number
  }

  type uploadFileParams = {
    folder?: string
  }

  type UserAdminRequest = {
    id?: string
    userName?: string
    userAvatar?: string
    userPhone?: string
    userStatus?: number
    userRole?: string
  }

  type UserCouponVO = {
    id?: string
    couponId?: string
    couponName?: string
    couponType?: string
    discountAmount?: number
    minAmount?: number
    useStatus?: number
    userId?: string
    grantType?: string
    usedOrderId?: string
  }

  type UserLoginRequest = {
    userAccount?: string
    userPassword?: string
  }

  type UserRegisterRequest = {
    userAccount?: string
    userPassword?: string
    checkPassword?: string
  }

  type UserResetPasswordRequest = {
    userAccount?: string
    userPhone?: string
    newPassword?: string
    checkPassword?: string
  }

  type UserUpdateRequest = {
    userName?: string
    userAvatar?: string
    userPhone?: string
  }

  type UserVO = {
    id?: string
    userAccount?: string
    userName?: string
    userAvatar?: string
    userPhone?: string
    userRole?: string
    userStatus?: number
    createTime?: string
  }

  type verifyByGetParams = {
    code: string
  }
}
